import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Learn & Grow',
  description: 'Educational resources, market insights, investment guides, and everything you need to succeed on AfroConnect.',
  openGraph: {
    title: 'Learn & Grow — AfroConnect',
    description: 'Educational resources and market insights for African business.',
    url: '/learn',
  },
}

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
