'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, CheckCircle, AlertCircle } from 'lucide-react'
import axios from 'axios'

import api from '@/utils/api'

export default function FileUpload() {
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setUploading(true)
    setUploadStatus('idle')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      setUploadStatus('success')
      setMessage(`文档 "${file.name}" 上传成功！`)
    } catch (error: any) {
      setUploadStatus('error')
      setMessage(error.message || '上传失败，请重试')
      console.error('Upload error:', error)
    } finally {
      setUploading(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
    },
    multiple: false,
  })

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">上传文档</h2>
      
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center">
          {uploading ? (
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          ) : (
            <Upload className="h-12 w-12 text-gray-400 mb-4" />
          )}
          
          <p className="text-lg font-medium text-gray-900 mb-2">
            {uploading ? '正在上传...' : '拖拽文件到这里或点击选择'}
          </p>
          
          <p className="text-sm text-gray-500">
            支持 PDF、Word、TXT、Markdown 格式
          </p>
        </div>
      </div>

      {/* Status Message */}
      {uploadStatus !== 'idle' && (
        <div className={`mt-6 p-4 rounded-lg flex items-center ${
          uploadStatus === 'success' 
            ? 'bg-green-50 text-green-800' 
            : 'bg-red-50 text-red-800'
        }`}>
          {uploadStatus === 'success' ? (
            <CheckCircle className="h-5 w-5 mr-2" />
          ) : (
            <AlertCircle className="h-5 w-5 mr-2" />
          )}
          {message}
        </div>
      )}

      {/* Supported Formats */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { name: 'PDF', icon: File, color: 'text-red-500' },
          { name: 'Word', icon: File, color: 'text-blue-500' },
          { name: 'TXT', icon: File, color: 'text-gray-500' },
          { name: 'Markdown', icon: File, color: 'text-green-500' },
        ].map((format) => (
          <div key={format.name} className="flex items-center p-3 bg-gray-50 rounded-lg">
            <format.icon className={`h-6 w-6 mr-2 ${format.color}`} />
            <span className="text-sm font-medium text-gray-700">{format.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
