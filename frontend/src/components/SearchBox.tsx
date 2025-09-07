'use client'

import { useState } from 'react'
import { Search, Loader2 } from 'lucide-react'
import axios from 'axios'

interface SearchBoxProps {
  onResults: (results: any[]) => void
}

export default function SearchBox({ onResults }: SearchBoxProps) {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setSearching(true)
    try {
      const response = await axios.post('http://localhost:8000/search', {
        query: query.trim(),
        limit: 10
      })
      
      onResults(response.data.results)
    } catch (error) {
      console.error('Search error:', error)
      onResults([])
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">智能搜索</h2>
      
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入关键词搜索文档内容..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={searching}
          />
        </div>
        
        <button
          type="submit"
          disabled={searching || !query.trim()}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {searching ? (
            <>
              <Loader2 className="animate-spin h-5 w-5 mr-2" />
              搜索中...
            </>
          ) : (
            <>
              <Search className="h-5 w-5 mr-2" />
              搜索
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-sm text-gray-600">
        <p className="font-medium mb-2">搜索提示：</p>
        <ul className="space-y-1">
          <li>• 使用关键词搜索文档内容</li>
          <li>• 支持语义搜索，理解上下文含义</li>
          <li>• 可以搜索概念、主题或具体信息</li>
        </ul>
      </div>
    </div>
  )
}
