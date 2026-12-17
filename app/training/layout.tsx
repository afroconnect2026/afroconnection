import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Training Programs',
  description: 'Build the skills you need to succeed — curated training programs for entrepreneurs, investors, and professionals across African markets.',
  openGraph: {
    title: 'Training Programs — AfroConnect',
    description: 'Curated training programs for African business success.',
    url: '/training',
  },
}

export default function TrainingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
