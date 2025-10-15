import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const FileMedia: CollectionConfig = {
  slug: 'fileMedia',
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['alt', 'formTitle', 'uploadFilename', 'updatedAt'],
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      //required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
    {
      name: 'uploadFilename',
      type: 'text',
      admin: {
        description: 'Custom filename stored in mediaUpload folder',
        readOnly: true,
      },
    },
    {
      name: 'formId',
      type: 'number',
      admin: {
        description: 'Form ID this file belongs to',
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'formTitle',
      type: 'text',
      admin: {
        description: 'Form title for easy reference',
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'submissionId',
      type: 'text',
      admin: {
        description: 'Form submission ID',
        readOnly: true,
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    afterDelete: [
      async ({ doc }) => {
        // Delete file from mediaUpload folder if it exists there
        if (doc.uploadFilename) {
          const mediaUploadPath = path.join(process.cwd(), 'public', 'mediaUpload', doc.uploadFilename)
          
          if (fs.existsSync(mediaUploadPath)) {
            try {
              fs.unlinkSync(mediaUploadPath)
              console.log(`Deleted file from mediaUpload: ${doc.uploadFilename}`)
            } catch (error) {
              console.error(`Failed to delete file from mediaUpload: ${doc.uploadFilename}`, error)
            }
          }
        }
      },
    ],
  },
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/mediaUpload'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}
