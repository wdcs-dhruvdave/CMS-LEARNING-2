'use client'

import type { TextField } from '@payloadcms/plugin-form-builder/types'
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form'

import { Label } from '@/components/ui/label'
import React, { useRef, useState } from 'react'

import { Error } from '../Error'
import { Width } from '../Width'
import { usePathname } from 'next/navigation'

const fileBoxStyle =
  'file-upload-style border-2 border-dashed border-[#FDB516] bg-creamyIvory rounded-lg p-12 text-center cursor-pointer hover:bg-creamyIvory transition-colors min-h-[7.5rem] flex flex-col justify-center items-center'

const filePreviewStyle =
  'file-upload-preview-style border-2 border-solid border-[#FFDF97] bg-creamyIvory rounded-[0.5rem] p-6 text-center min-h-[7.5rem]'

export const FileUpload: React.FC<
  TextField & {
    errors: Partial<FieldErrorsImpl>
    register: UseFormRegister<FieldValues>
    placeholder?: string
    allowMultiple?: boolean
  }
> = ({
  name,
  blockName,
  errors,
  label,
  register,
  required,
  width,
  placeholder,
  allowMultiple = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const pathname = usePathname()

  const fieldName = name || blockName || 'file-upload'

  const handleFileUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const fileArray = Array.from(files)
    setSelectedFiles(fileArray)

    const syntheticEvent = {
      target: {
        name: fieldName,
        value: allowMultiple ? fileArray : fileArray[0],
      },
    } as unknown as React.ChangeEvent<HTMLInputElement>

    const { onChange } = register(fieldName, { required })
    if (onChange) {
      onChange(syntheticEvent)
    }
  }

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)

    const syntheticEvent = {
      target: {
        name: fieldName,
        value: allowMultiple ? newFiles : newFiles[0] || null,
      },
    } as unknown as React.ChangeEvent<HTMLInputElement>

    const { onChange } = register(fieldName, { required })
    if (onChange) {
      onChange(syntheticEvent)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Width width={width} className="custom-form-fields fileupload-custom">
      <Label htmlFor={fieldName}>
        {label}
        {label && required && <span className="required">* <span className="sr-only">(required)</span></span>}
      </Label>

      <input
        ref={el => {
          fileInputRef.current = el
          register(fieldName, {
            required: `${label || 'This field'} is required`,
            validate: (value: File[] | File | FileList | null | undefined) => {
              if (!value) return `${label || 'This field'} is required`

              const files: File[] =
                value instanceof FileList
                  ? Array.from(value)
                  : Array.isArray(value)
                  ? value
                  : [value]

              if (required && files.length === 0) {
                return `${label || 'This field'} is required`
              }

              const maxTotalSize = 4 * 1024 * 1024
              const totalSize = files.reduce((sum, file) => sum + (file?.size || 0), 0)
              if (totalSize > maxTotalSize) {
                return `Total size of all files must be smaller than 4 MB`
              }
              return true
            },
          })
        }}
        type="file"
        id={fieldName}
        name={fieldName} // THIS LINE IS ADDED
        multiple={pathname == '/start-project' ? true : allowMultiple}
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        onChange={e => {
          const files = e.target.files ? Array.from(e.target.files) : []
          const syntheticEvent = {
            target: {
              name: fieldName,
              value: files,
            },
          }
          handleFileSelect(e)
          register(fieldName).onChange(syntheticEvent)
        }}
        className="hidden"
      />

      {selectedFiles.length === 0 ? (
        <div onClick={handleFileUploadClick} className={fileBoxStyle}>
          <p className="text-gray-600 text-sm font-medium font-dmSans">
            Drag and Drop Docx, PDF, JPEG, PNG attachment <br /> Or{' '}
            <span className="text-gray-900 underline hover:no-underline">Browse Files</span>
          </p>
          {placeholder && <p className="text-gray-500 text-xs mt-2">{placeholder}</p>}
        </div>
      ) : (
        <div className={filePreviewStyle}>
          <div className="space-y-3">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-white rounded-lg p-3 border border-gray-200"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {errors[fieldName] && <Error name={fieldName} />}
    </Width>
  )
}