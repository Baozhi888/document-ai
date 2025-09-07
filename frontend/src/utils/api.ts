import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30秒超时
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    
    // 统一错误处理
    if (error.response?.status === 413) {
      throw new Error('文件过大，请选择较小的文件')
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.error || '请求参数错误')
    } else if (error.response?.status >= 500) {
      throw new Error('服务器错误，请稍后重试')
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('请求超时，请检查网络连接')
    }
    
    throw new Error(error.response?.data?.error || '网络错误')
  }
)

export default api
