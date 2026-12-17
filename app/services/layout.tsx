import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Professional Services',
  description: 'Expert support for African entrepreneurs and businesses — résumé writing, business plan development, mentorship, and legal compliance services.',
  openGraph: {
    title: 'Professional Services — AfroConnect',
    description: 'Expert support to help you succeed on AfroConnect.',
    url: '/services',
  },
}

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
