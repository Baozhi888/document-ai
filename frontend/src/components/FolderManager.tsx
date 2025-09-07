'use client'

import { useState, useEffect } from 'react'
import { Folder, FileText, Search, ChevronRight } from 'lucide-react'
import api from '@/utils/api'

interface FolderInfo {
  name: string
  document_count: number
}

interface Document {
  id: string
  filename: string
  folder?: string
  created_at: string
}

export default function FolderManager() {
  const [folders, setFolders] = useState<FolderInfo[]>([])
  const [selectedFolder, setSelectedFolder] = useState<string>('')
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])

  useEffect(() => {
    fetchFolders()
  }, [])

  const fetchFolders = async () => {
    try {
      const response = await api.get('/folders')
      setFolders(response.data.folders)
    } catch (error) {
      console.error('获取文件夹失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const selectFolder = async (folderName: string) => {
    setSelectedFolder(folderName)
    setSearchResults([])
    
    try {
      const response = await api.get(`/documents/${encodeURIComponent(folderName)}`)
      setDocuments(response.data.documents)
    } catch (error) {
      console.error('获取文件夹文档失败:', error)
      setDocuments([])
    }
  }

  const searchInFolder = async () => {
    if (!searchQuery.trim()) return

    try {
      const response = await api.post(`/search/folder/${encodeURIComponent(selectedFolder)}`, {
        query: searchQuery,
        limit: 10
      })
      setSearchResults(response.data.results)
    } catch (error) {
      console.error('文件夹搜索失败:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-500">加载文件夹...</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">文件夹管理</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 文件夹列表 */}
        <div className="lg:col-span-1">
          <h3 className="text-lg font-medium text-gray-900 mb-4">文件夹列表</h3>
          <div className="space-y-2">
            {folders.map((folder) => (
              <button
                key={folder.name}
                onClick={() => selectFolder(folder.name)}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  selectedFolder === folder.name
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center">
                  <Folder className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="font-medium text-gray-900">{folder.name}</span>
                </div>
                <div className="flex items-center">
                  <span className="text-sm text-gray-500 mr-2">
                    {folder.document_count}
                  </span>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 文档列表和搜索 */}
        <div className="lg:col-span-2">
          {selectedFolder && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {selectedFolder} 中的文档
                </h3>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="在此文件夹中搜索..."
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyPress={(e) => e.key === 'Enter' && searchInFolder()}
                  />
                  <button
                    onClick={searchInFolder}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* 搜索结果 */}
              {searchResults.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-3">
                    搜索结果 ({searchResults.length})
                  </h4>
                  <div className="space-y-3">
                    {searchResults.map((result, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{result.filename}</span>
                          <span className="text-sm text-gray-500">
                            {(result.score * 100).toFixed(1)}% 匹配
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">
                          {result.content.substring(0, 200)}...
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 文档列表 */}
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <FileText className="h-5 w-5 text-blue-600 mr-3" />
                        <div>
                          <h4 className="font-medium text-gray-900">{doc.filename}</h4>
                          <p className="text-sm text-gray-500">
                            {formatDate(doc.created_at)}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        已索引
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {documents.length === 0 && searchResults.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>此文件夹中暂无文档</p>
                </div>
              )}
            </>
          )}

          {!selectedFolder && (
            <div className="text-center py-12 text-gray-500">
              <Folder className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <p className="text-lg mb-2">选择一个文件夹</p>
              <p className="text-sm">查看文件夹中的文档和进行搜索</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
