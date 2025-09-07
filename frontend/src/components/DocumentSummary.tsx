'use client'

import { useState } from 'react'
import { FileText, Loader2, Sparkles } from 'lucide-react'
import api from '@/utils/api'

interface DocumentSummaryProps {
  docId: string
  filename: string
}

export default function DocumentSummary({ docId, filename }: DocumentSummaryProps) {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generateSummary = async () => {
    setLoading(true)
    setError('')
    
    try {
      const response = await api.post('/summarize', { doc_id: docId })
      setSummary(response.data.summary)
    } catch (error: any) {
      setError(error.message || '总结生成失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FileText className="h-5 w-5 mr-2 text-blue-600" />
          {filename}
        </h3>
        
        <button
          onClick={generateSummary}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="animate-spin h-4 w-4 mr-2" />
          ) : (
            <Sparkles className="h-4 w-4 mr-2" />
          )}
          {loading ? '生成中...' : '生成总结'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {summary && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">文档总结：</h4>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {summary}
          </p>
        </div>
      )}

      {!summary && !loading && !error && (
        <div className="text-center py-8 text-gray-500">
          <Sparkles className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p>点击按钮生成文档智能总结</p>
        </div>
      )}
    </div>
  )
}
