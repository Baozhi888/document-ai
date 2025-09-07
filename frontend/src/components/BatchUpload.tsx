'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, File, CheckCircle, AlertCircle, Folder, X } from 'lucide-react'
import api from '@/utils/api'

export default function BatchUpload() {
  const [files, setFiles] = useState<File[]>([])
  const [folderName, setFolderName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [results, setResults] = useState<any[]>([])
  const [errors, setErrors] = useState<string[]>([])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles])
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
    multiple: true,
  })

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleBatchUpload = async () => {
    if (files.length === 0) return

    setUploading(true)
    setResults([])
    setErrors([])

    try {
      const formData = new FormData()
      files.forEach(file => {
        formData.append('files', file)
      })
      
      if (folderName.trim()) {
        formData.append('folder_name', folderName.trim())
      }

      const response = await api.post('/upload/batch', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      setResults(response.data.results)
      setErrors(response.data.errors)
      
      if (response.data.errors.length === 0) {
        setFiles([])
        setFolderName('')
      }
    } catch (error: any) {
      setErrors([error.message || '批量上传失败'])
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">批量上传文档</h2>
      
      {/* 文件夹名称输入 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          文件夹名称（可选）
        </label>
        <div className="relative">
          <Folder className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="输入文件夹名称，留空则保存到根目录"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* 拖拽上传区域 */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-lg font-medium text-gray-900 mb-2">
          拖拽多个文件到这里或点击选择
        </p>
        <p className="text-sm text-gray-500">
          支持 PDF、Word、TXT、Markdown 格式，最多20个文件
        </p>
      </div>

      {/* 文件列表 */}
      {files.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">
            待上传文件 ({files.length})
          </h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <File className="h-4 w-4 text-blue-600 mr-2" />
                  <span className="text-sm text-gray-700">{file.name}</span>
                  <span className="text-xs text-gray-500 ml-2">
                    ({(file.size / 1024 / 1024).toFixed(1)} MB)
                  </span>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 上传按钮 */}
      <div className="mt-6">
        <button
          onClick={handleBatchUpload}
          disabled={uploading || files.length === 0}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              上传中...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 mr-2" />
              批量上传 ({files.length} 个文件)
            </>
          )}
        </button>
      </div>

      {/* 上传结果 */}
      {(results.length > 0 || errors.length > 0) && (
        <div className="mt-6 space-y-4">
          {results.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                <h4 className="font-medium text-green-800">上传成功 ({results.length})</h4>
              </div>
              <div className="space-y-1">
                {results.map((result, index) => (
                  <p key={index} className="text-sm text-green-700">
                    ✓ {result.filename}
                  </p>
                ))}
              </div>
            </div>
          )}

          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                <h4 className="font-medium text-red-800">上传失败 ({errors.length})</h4>
              </div>
              <div className="space-y-1">
                {errors.map((error, index) => (
                  <p key={index} className="text-sm text-red-700">
                    ✗ {error}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
