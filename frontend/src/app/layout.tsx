import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '文档智能体 - Document AI',
  description: '智能文档整理、搜索和总结系统',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
