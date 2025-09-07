'use client'

import { useState, useEffect } from 'react'
import { FileText, Calendar, Loader2 } from 'lucide-react'
import api from '@/utils/api'

interface Document {
  id: string
  filename: string
  created_at: string
}

interface DocumentListProps {
  onSelectDoc?: (doc: {id: string, filename: string}) => void
}

export default function DocumentList({ onSelectDoc }: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDocId, setSelectedDocId] = useState<string>('')

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/documents')
      setDocuments(response.data.documents)
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectDoc = (doc: Document) => {
    setSelectedDocId(doc.id)
    onSelectDoc?.({ id: doc.id, filename: doc.filename })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <Loader2 className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4" />
        <p className="text-gray-500">加载文档列表...</p>
      </div>
    )
  }

  if (documents.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 mb-2">暂无文档</p>
        <p className="text-sm text-gray-400">请先上传一些文档</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">文档管理</h2>
      
      <div className="space-y-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            onClick={() => handleSelectDoc(doc)}
            className={`flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all cursor-pointer ${
              selectedDocId === doc.id 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200'
            }`}
          >
            <div className="flex items-center">
              <FileText className="h-6 w-6 text-blue-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">{doc.filename}</h3>
                <div className="flex items-center text-sm text-gray-500 mt-1">
                  <Calendar className="h-4 w-4 mr-1" />
                  {formatDate(doc.created_at)}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                已索引
              </span>
              {selectedDocId === doc.id && (
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  已选择
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
        <p className="font-medium mb-2">统计信息：</p>
        <p>总文档数: {documents.length}</p>
      </div>
    </div>
  )
}
