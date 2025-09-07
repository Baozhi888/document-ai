'use client'

import { useState, useEffect } from 'react'
import { BarChart3, FileText, Folder, Database, PieChart } from 'lucide-react'
import api from '@/utils/api'

interface Statistics {
  total_documents: number
  total_folders: number
  total_chunks: number
  file_types: Record<string, number>
  folders: string[]
}

export default function SystemStats() {
  const [stats, setStats] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await api.get('/stats')
      setStats(response.data.statistics)
    } catch (error) {
      console.error('获取统计信息失败:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-500">加载统计信息...</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">暂无统计数据</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <BarChart3 className="h-6 w-6 mr-2 text-blue-600" />
        系统统计
      </h2>

      {/* 总览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-blue-600">总文档数</p>
              <p className="text-2xl font-bold text-blue-900">{stats.total_documents}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center">
            <Folder className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-green-600">文件夹数</p>
              <p className="text-2xl font-bold text-green-900">{stats.total_folders}</p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center">
            <Database className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-purple-600">文档块数</p>
              <p className="text-2xl font-bold text-purple-900">{stats.total_chunks}</p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 rounded-lg p-4">
          <div className="flex items-center">
            <PieChart className="h-8 w-8 text-orange-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-orange-600">文件类型</p>
              <p className="text-2xl font-bold text-orange-900">
                {Object.keys(stats.file_types).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 文件类型分布 */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">文件类型分布</h3>
          <div className="space-y-3">
            {Object.entries(stats.file_types).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                  <span className="font-medium text-gray-700 uppercase">{type}</span>
                </div>
                <div className="flex items-center">
                  <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ 
                        width: `${(count / stats.total_documents) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 文件夹列表 */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">文件夹列表</h3>
          <div className="max-h-64 overflow-y-auto">
            <div className="space-y-2">
              {stats.folders.map((folder, index) => (
                <div key={index} className="flex items-center p-2 bg-gray-50 rounded-lg">
                  <Folder className="h-4 w-4 text-blue-600 mr-2" />
                  <span className="text-sm text-gray-700">{folder}</span>
                </div>
              ))}
              {stats.folders.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  暂无文件夹
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 刷新按钮 */}
      <div className="mt-6 text-center">
        <button
          onClick={fetchStats}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          刷新统计
        </button>
      </div>
    </div>
  )
}
