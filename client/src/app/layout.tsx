import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/Header'
import { ToasterProvider } from '@/providers/ToasterProvider'
import { AuthProvider } from '@/providers/AuthProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '技术问答网站',
  description: '一个基于Next.js和NestJS的技术问答平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50">
              {children}
            </main>
            <footer className="bg-white border-t py-6">
              <div className="container mx-auto px-4 text-center text-gray-600">
                <p>© 2024 技术问答网站. All rights reserved.</p>
              </div>
            </footer>
          </div>
          <ToasterProvider />
        </AuthProvider>
      </body>
    </html>
  )
}
