import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Smart Business Assistant',
  description: 'Your personal business assistant — bookkeeping, smart email replies, receipt tracking, and tax document management, all in one place.',
  openGraph: {
    title: 'Smart Business Assistant — AfroConnect',
    description: 'Manage bookkeeping, emails, receipts, and tax documents with your personal business assistant.',
    url: '/assistant',
  },
}

export default function AssistantLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
