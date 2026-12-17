'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Lightbulb,
  MessageSquare,
  Newspaper,
  Sparkles,
  Star,
  TrendingUp,
  UserPlus,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'

const sampleStories = [
  {
    id: 1,
    category: 'successStories',
    title: 'How a Lagos Startup Found Its Series A Lead Through AfroConnect',
    excerpt: 'After months of cold outreach with no results, one founder found the right investor match within two weeks of joining the platform.',
    author: 'AfroConnect Team',
    date: '2026-12-10',
    readTime: '5 min read',
    featured: true,
  },
  {
    id: 2,
    category: 'insights',
    title: 'The Rise of Fintech in East Africa: What Investors Need to Know',
    excerpt: 'East Africa is becoming a hotbed for fintech innovation. Here are the trends, opportunities, and what smart investors are watching.',
    author: 'AfroConnect Team',
    date: '2026-12-05',
    readTime: '8 min read',
    featured: false,
  },
  {
    id: 3,
    category: 'tips',
    title: '5 Ways to Optimize Your AfroConnect Profile for Better Matches',
    excerpt: 'Your profile is your first impression. Here are actionable tips to make sure the right people find you.',
    author: 'AfroConnect Team',
    date: '2026-11-28',
    readTime: '4 min read',
    featured: false,
  },
  {
    id: 4,
    category: 'successStories',
    title: 'From Kigali to London: A Cross-Border Partnership Story',
    excerpt: 'Two members connected on AfroConnect and built a distribution partnership that now operates in three countries.',
    author: 'AfroConnect Team',
    date: '2026-11-20',
    readTime: '6 min read',
    featured: false,
  },
  {
    id: 5,
    category: 'news',
    title: 'AfroConnect Launches Bilingual Support: English and French',
    excerpt: 'Our platform now supports both English and French, making it accessible to francophone Africa and beyond.',
    author: 'AfroConnect Team',
    date: '2026-11-17',
    readTime: '3 min read',
    featured: false,
  },
  {
    id: 6,
    category: 'insights',
    title: 'Understanding Investment Stages: A Guide for African Founders',
    excerpt: 'From pre-seed to Series B — learn what investors look for at each stage and how to position your startup.',
    author: 'AfroConnect Team',
    date: '2026-11-10',
    readTime: '7 min read',
    featured: false,
  },
]

const categoryIcons: Record<string, typeof BookOpen> = {
  successStories: Star,
  insights: Lightbulb,
  tips: TrendingUp,
  news: Newspaper,
}

export default function BlogPage() {
  const { t } = useTranslation()

  const categories = [
    { key: 'all', label: t('blog.categories.all') },
    { key: 'successStories', label: t('blog.categories.successStories') },
    { key: 'insights', label: t('blog.categories.insights') },
    { key: 'tips', label: t('blog.categories.tips') },
    { key: 'news', label: t('blog.categories.news') },
  ]

  const featured = sampleStories.find((s) => s.featured)
  const rest = sampleStories.filter((s) => !s.featured)

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Hero */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6">
            <BookOpen className="w-4 h-4 text-gold-500" />
            <span className="text-white text-sm font-medium">{t('blog.title')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t('blog.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-2xl mx-auto">
            {t('blog.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Category Filters */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-3">
          {categories.map((cat) => (
            <button
              key={cat.key}
              className="px-4 py-2 rounded-full text-sm font-medium bg-white/10 text-white border border-white/20 hover:bg-gold-500 hover:text-navy-900 hover:border-gold-500 transition-all"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Story */}
      {featured && (
        <section className="px-4 sm:px-6 lg:px-8 pb-12">
          <motion.div
            className="max-w-6xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl p-8 sm:p-10 hover:border-gold-500/40 transition-all">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-gold-500" />
                <span className="text-gold-500 text-sm font-semibold uppercase tracking-wider">{t('blog.featured')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-4">{featured.title}</h2>
              <p className="text-gray-300 mb-6 leading-relaxed">{featured.excerpt}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span>{featured.author}</span>
                  <span>·</span>
                  <span>{featured.readTime}</span>
                </div>
                <span className="inline-flex items-center gap-2 text-gold-500 font-semibold text-sm hover:text-gold-400 transition-colors cursor-pointer">
                  {t('blog.readMore')} <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* Story Grid */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((story, i) => {
            const Icon = categoryIcons[story.category] || BookOpen
            return (
              <motion.div
                key={story.id}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-gold-500/40 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <Icon className="w-4 h-4 text-gold-500" />
                  <span className="text-gold-500 text-xs font-semibold uppercase tracking-wider">
                    {t(`blog.categories.${story.category}`)}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3">{story.title}</h3>
                <p className="text-sm text-gray-300 mb-4 leading-relaxed">{story.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{story.readTime}</span>
                  <span className="inline-flex items-center gap-1 text-gold-500 font-medium hover:text-gold-400 transition-colors cursor-pointer">
                    {t('blog.readMore')} <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <MessageSquare className="w-12 h-12 text-gold-500 mx-auto mb-6" />
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            {t('blog.form.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">
            {t('blog.form.contentPlaceholder')}
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
          >
            <UserPlus className="w-5 h-5" />
            {t('blog.shareStory')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
