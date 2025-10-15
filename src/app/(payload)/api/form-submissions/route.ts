import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import path from 'path'

export async function POST(req: NextRequest) {
  try {
    const payload = await getPayload({ config })
    const contentType = req.headers.get('content-type') || ''

    // For form submissions with files (multipart/form-data)
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData()

      // Handle file uploads
      const formId = formData.get('form') as string
      const submissionDataStr = formData.get('submissionData') as string
      const submissionData = JSON.parse(submissionDataStr)

      // Get form details for metadata
      const formDetails = await payload.findByID({
        collection: 'forms',
        id: parseInt(formId),
      })

      // Process files and create media entries
      const processedData: any = []

      // Collect files by field (handles files[], files[0], etc.)
      const filesByField = new Map<string, File[]>()

      for (const [key, value] of formData.entries()) {
        if (
          value instanceof File &&
          key !== 'form' &&
          key !== 'submissionData'
        ) {
          const baseKey = key.replace(/\[\d+\]/g, '').replace(/\[\]/g, '')
          const arr = filesByField.get(baseKey) || []
          arr.push(value)
          filesByField.set(baseKey, arr)
        }
      }

      for (const [fieldName, files] of filesByField) {
        const uploaded: Array<{ url: string; id: string; filename: string }> = []

        for (const file of files) {
          const arrayBuffer = await file.arrayBuffer()
          const buffer = Buffer.from(arrayBuffer)

          const timestamp = Date.now()
          const randomStr = Math.random().toString(36).substring(2, 8)
          const ext = path.extname(file.name)
          const baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9]/g, '_')
          const uniqueFilename = `${baseName}_${timestamp}_${randomStr}${ext}`

          const payloadFile = {
            name: uniqueFilename,
            data: buffer,
            mimetype: file.type,
            size: file.size,
          }

          // Let Payload handle file saving
          const mediaDoc = await payload.create({
            collection: 'fileMedia',
            data: {
              alt: file.name,
              uploadFilename: uniqueFilename,
              formId: parseInt(formId),
              formTitle: formDetails.title,
            },
            file: payloadFile,
          })

          uploaded.push({
            url: `${process.env.NEXT_PUBLIC_SERVER_URL}${mediaDoc.url}` || `${process.env.NEXT_PUBLIC_SERVER_URL}/mediaUpload/${uniqueFilename}`,
            id: mediaDoc.id.toString(),
            filename: file.name,
          })
        }

        processedData.push({
          field: fieldName,
          value: uploaded.length === 1 ? uploaded[0].url : uploaded.map((u) => u.url),
          mediaId: uploaded.length === 1 ? uploaded[0].id : uploaded.map((u) => u.id),
          filename: uploaded.length === 1 ? uploaded[0].filename : uploaded.map((u) => u.filename),
        })
      }

      submissionData.forEach((item: any) => {
        if (item.value !== 'FILE_UPLOAD') {
          processedData.push({
            field: item.field,
            value: item.value.toString(),
          })
        }
      })

      // Create form submission
      const submission = await payload.create({
        collection: 'form-submissions',
        data: {
          form: parseInt(formId),
          submissionData: processedData,
        },
      })

      // Update fileMedia entries with submission ID
      for (const [fieldName, files] of filesByField) {
        for (const file of files) {
          // Find and update media entries with submission ID
          const mediaEntries = await payload.find({
            collection: 'fileMedia',
            where: {
              and: [
                { formId: { equals: parseInt(formId) } },
                { alt: { equals: file.name } },
                { submissionId: { exists: false } },
              ],
            },
            limit: 1,
          })

          if (mediaEntries.docs.length > 0) {
            await payload.update({
              collection: 'fileMedia',
              id: mediaEntries.docs[0].id,
              data: {
                submissionId: submission.id.toString(),
              },
            })
          }
        }
      }

      return NextResponse.json(submission)
    } else {
      // For simple JSON submissions
      const body = await req.json()
      
      const submissionData = {
        form: typeof body.form === 'string' ? parseInt(body.form) : body.form,
        submissionData: body.submissionData,
      }

      const submission = await payload.create({
        collection: 'form-submissions',
        data: submissionData,
      })

      return NextResponse.json(submission)
    }
  } catch (error) {
    console.error('Form submission error:', error)
    return NextResponse.json({
      error: 'Failed to submit form',
      details: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}
