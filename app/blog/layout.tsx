import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Stories & Insights',
  description:
    'Real experiences, success stories, and insights from the AfroConnect community. Learn how members connect, grow, and succeed.',
  openGraph: {
    title: 'Stories & Insights — AfroConnect',
    description: 'Real experiences and success stories from the AfroConnect community.',
    url: '/blog',
  },
}

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
