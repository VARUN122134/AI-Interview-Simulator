import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Virtual Interviewer',
  description: 'Premium Virtual Interview Simulator',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="fixed bottom-6 right-6 px-6 py-3 rounded-full text-white font-bold text-sm z-[9999] pointer-events-none shadow-[0_0_20px_rgba(59,130,246,0.5)] border border-white/10 bg-gradient-to-r from-blue-900/90 to-indigo-900/90 backdrop-blur-md animate-floating">
          ai job interview simulator
        </div>
        {children}
      </body>
    </html>
  )
}
