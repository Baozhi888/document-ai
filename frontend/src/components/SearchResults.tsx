'use client'

import { FileText, Star } from 'lucide-react'

interface SearchResult {
  doc_id: string
  filename: string
  content: string
  score: number
}

interface SearchResultsProps {
  results: SearchResult[]
}

export default function SearchResults({ results }: SearchResultsProps) {
  if (results.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">暂无搜索结果</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        搜索结果 ({results.length})
      </h3>
      
      <div className="space-y-4">
        {results.map((result, index) => (
          <div
            key={`${result.doc_id}-${index}`}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center">
                <FileText className="h-5 w-5 text-blue-600 mr-2" />
                <h4 className="font-medium text-gray-900">{result.filename}</h4>
              </div>
              
              <div className="flex items-center text-sm text-gray-500">
                <Star className="h-4 w-4 mr-1 text-yellow-500" />
                {(result.score * 100).toFixed(1)}%
              </div>
            </div>
            
            <p className="text-gray-700 leading-relaxed">
              {result.content.length > 300 
                ? `${result.content.substring(0, 300)}...` 
                : result.content
              }
            </p>
            
            <div className="mt-3 pt-3 border-t border-gray-100">
              <span className="text-xs text-gray-500">
                文档ID: {result.doc_id}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
