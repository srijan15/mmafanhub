import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'UFC Fan Hub — Stats · Schedule · News · Picks',
  description: 'The ultimate UFC companion. Compare fighters, track events in your timezone, follow live news spoiler-free, and make fight picks.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{minHeight:'100vh',background:'#080808',color:'#F2F2F2'}}>
        {children}
      </body>
    </html>
  )
}
