'use client'

import { useState } from 'react'
import { Upload, Search, FileText, Brain, Sparkles, FolderOpen, UploadCloud, BarChart3 } from 'lucide-react'
import FileUpload from '@/components/FileUpload'
import BatchUpload from '@/components/BatchUpload'
import SearchBox from '@/components/SearchBox'
import DocumentList from '@/components/DocumentList'
import SearchResults from '@/components/SearchResults'
import DocumentSummary from '@/components/DocumentSummary'
import FolderManager from '@/components/FolderManager'
import SystemStats from '@/components/SystemStats'

export default function Home() {
  const [activeTab, setActiveTab] = useState('upload')
  const [searchResults, setSearchResults] = useState([])
  const [selectedDoc, setSelectedDoc] = useState<{id: string, filename: string} | null>(null)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Brain className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">文档智能体</h1>
          </div>
          <p className="text-xl text-gray-600">
            智能文档整理、搜索和总结系统 - 支持多文档和文件夹管理
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-md flex flex-wrap">
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${
                activeTab === 'upload'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <Upload className="h-4 w-4 mr-1" />
              单文档
            </button>
            <button
              onClick={() => setActiveTab('batch')}
              className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${
                activeTab === 'batch'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <UploadCloud className="h-4 w-4 mr-1" />
              批量上传
            </button>
            <button
              onClick={() => setActiveTab('folders')}
              className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${
                activeTab === 'folders'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <FolderOpen className="h-4 w-4 mr-1" />
              文件夹
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${
                activeTab === 'search'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <Search className="h-4 w-4 mr-1" />
              搜索
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${
                activeTab === 'documents'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <FileText className="h-4 w-4 mr-1" />
              文档
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${
                activeTab === 'summary'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <Sparkles className="h-4 w-4 mr-1" />
              总结
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center px-3 py-2 rounded-md transition-colors text-sm ${
                activeTab === 'stats'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              统计
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-6xl mx-auto">
          {activeTab === 'upload' && <FileUpload />}
          {activeTab === 'batch' && <BatchUpload />}
          {activeTab === 'folders' && <FolderManager />}
          {activeTab === 'stats' && <SystemStats />}
          
          {activeTab === 'search' && (
            <div className="space-y-6">
              <SearchBox onResults={setSearchResults} />
              <SearchResults results={searchResults} />
            </div>
          )}
          
          {activeTab === 'documents' && (
            <DocumentList onSelectDoc={setSelectedDoc} />
          )}
          
          {activeTab === 'summary' && (
            <div className="space-y-6">
              {selectedDoc ? (
                <DocumentSummary 
                  docId={selectedDoc.id} 
                  filename={selectedDoc.filename} 
                />
              ) : (
                <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                  <Sparkles className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-2">请先选择一个文档</p>
                  <p className="text-sm text-gray-400">
                    在"文档管理"页面选择要总结的文档
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
