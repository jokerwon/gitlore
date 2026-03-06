import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GitLore - AI-Powered Code Knowledge Base',
  description: 'Transform your code repositories into queryable, explainable knowledge systems with AI',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
