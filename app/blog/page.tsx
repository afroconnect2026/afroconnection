'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Lightbulb,
  Mail,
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
import { createClient } from '@/lib/supabase/client'

interface BlogPost {
  id: string
  title: string
  slug: string
  category: string
  excerpt: string
  author_name: string
  read_time: string
  featured: boolean
  published_at: string
}

const fallbackStories: BlogPost[] = [
  {
    id: '1',
    category: 'successStories',
    title: 'How a Lagos Startup Found Its Series A Lead Through AfroConnect',
    slug: 'lagos-startup-series-a-afroconnect',
    excerpt: 'After months of cold outreach with no results, one founder found the right investor match within two weeks of joining the platform.',
    author_name: 'AfroConnect Team',
    published_at: '2026-12-10',
    read_time: '5 min read',
    featured: true,
  },
  {
    id: '2',
    category: 'insights',
    title: 'The Rise of Fintech in East Africa: What Investors Need to Know',
    slug: 'fintech-east-africa-investors',
    excerpt: 'East Africa is becoming a hotbed for fintech innovation. Here are the trends, opportunities, and what smart investors are watching.',
    author_name: 'AfroConnect Team',
    published_at: '2026-12-05',
    read_time: '8 min read',
    featured: false,
  },
  {
    id: '3',
    category: 'tips',
    title: '5 Ways to Optimize Your AfroConnect Profile for Better Matches',
    slug: 'optimize-afroconnect-profile',
    excerpt: 'Your profile is your first impression. Here are actionable tips to make sure the right people find you.',
    author_name: 'AfroConnect Team',
    published_at: '2026-11-28',
    read_time: '4 min read',
    featured: false,
  },
  {
    id: '4',
    category: 'successStories',
    title: 'From Kigali to London: A Cross-Border Partnership Story',
    slug: 'kigali-london-cross-border-partnership',
    excerpt: 'Two members connected on AfroConnect and built a distribution partnership that now operates in three countries.',
    author_name: 'AfroConnect Team',
    published_at: '2026-11-20',
    read_time: '6 min read',
    featured: false,
  },
  {
    id: '5',
    category: 'news',
    title: 'AfroConnect Launches Bilingual Support: English and French',
    slug: 'afroconnect-bilingual-english-french',
    excerpt: 'Our platform now supports both English and French, making it accessible to francophone Africa and beyond.',
    author_name: 'AfroConnect Team',
    published_at: '2026-11-17',
    read_time: '3 min read',
    featured: false,
  },
  {
    id: '6',
    category: 'insights',
    title: 'Understanding Investment Stages: A Guide for African Founders',
    slug: 'understanding-investment-stages-african-founders',
    excerpt: 'From pre-seed to Series B — learn what investors look for at each stage and how to position your startup.',
    author_name: 'AfroConnect Team',
    published_at: '2026-11-10',
    read_time: '7 min read',
    featured: false,
  },
]

const categoryIcons: Record<string, typeof BookOpen> = {
  successStories: Star,
  insights: Lightbulb,
  tips: TrendingUp,
  news: Newspaper,
}

function formatDate(dateStr: string, locale: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function BlogPage() {
  const { t, locale } = useTranslation()
  const [activeCategory, setActiveCategory] = useState('all')
  const [stories, setStories] = useState<BlogPost[]>(fallbackStories)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('blog_posts')
      .select('id, title, slug, category, excerpt, author_name, read_time, featured, published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setStories(data)
        }
        setLoaded(true)
      })
  }, [])

  const categories = [
    { key: 'all', label: t('blog.categories.all') },
    { key: 'successStories', label: t('blog.categories.successStories') },
    { key: 'insights', label: t('blog.categories.insights') },
    { key: 'tips', label: t('blog.categories.tips') },
    { key: 'news', label: t('blog.categories.news') },
  ]

  const featured = stories.find((s) => s.featured)
  const filteredStories = stories.filter((s) => {
    if (activeCategory === 'all') return !s.featured
    return s.category === activeCategory && !s.featured
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Breadcrumb */}
      <div className="pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">{t('breadcrumbs.home')}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('breadcrumbs.blog')}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="pt-8 pb-16 px-4 sm:px-6 lg:px-8">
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
        <div className="max-w-6xl mx-auto">
          <p className="text-sm text-gray-400 mb-3 text-center">{t('blog.filterBy')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium border transition-all ${
                  activeCategory === cat.key
                    ? 'bg-gold-500 text-navy-900 border-gold-500 shadow-lg shadow-gold-500/25'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                {cat.label}
                {cat.key !== 'all' && (
                  <span className="ml-2 text-xs opacity-70">
                    ({stories.filter(s => s.category === cat.key).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Story */}
      {featured && activeCategory === 'all' && (
        <section className="px-4 sm:px-6 lg:px-8 pb-12">
          <motion.div
            className="max-w-6xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl overflow-hidden hover:border-gold-500/40 transition-all group">
              <div className="h-3 bg-gradient-to-r from-gold-500 via-primary-500 to-gold-500" />
              <div className="p-8 sm:p-10">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4 text-gold-500" />
                  <span className="text-gold-500 text-sm font-semibold uppercase tracking-wider">{t('blog.featured')}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-4 group-hover:text-gold-100 transition-colors">
                  {featured.title}
                </h2>
                <p className="text-gray-300 mb-6 leading-relaxed text-lg">{featured.excerpt}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span>{featured.author_name}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-500" />
                    <span>{formatDate(featured.published_at, locale)}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-500" />
                    <span>{featured.read_time}</span>
                  </div>
                  <span className="inline-flex items-center gap-2 text-gold-500 font-semibold text-sm group-hover:text-gold-400 transition-colors cursor-pointer">
                    {t('blog.readMore')} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* Story Grid */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {filteredStories.length > 0 ? (
              <motion.div
                key={activeCategory}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {filteredStories.map((story, i) => {
                  const Icon = categoryIcons[story.category] || BookOpen
                  return (
                    <motion.div
                      key={story.id}
                      className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 hover:border-gold-500/40 transition-all"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <div className={`h-1.5 bg-gradient-to-r ${
                        story.category === 'successStories' ? 'from-gold-500 to-gold-600' :
                        story.category === 'insights' ? 'from-blue-500 to-blue-600' :
                        story.category === 'tips' ? 'from-primary-500 to-primary-600' :
                        'from-purple-500 to-purple-600'
                      }`} />
                      <div className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                          <Icon className="w-4 h-4 text-gold-500" />
                          <span className="text-gold-500 text-xs font-semibold uppercase tracking-wider">
                            {t(`blog.categories.${story.category}`)}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-3 group-hover:text-gold-100 transition-colors">
                          {story.title}
                        </h3>
                        <p className="text-sm text-gray-300 mb-4 leading-relaxed">{story.excerpt}</p>
                        <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-white/5">
                          <div className="flex items-center gap-2">
                            <span>{formatDate(story.published_at, locale)}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-500" />
                            <span>{story.read_time}</span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-gold-500 font-medium group-hover:text-gold-400 transition-colors cursor-pointer">
                            {t('blog.readMore')} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className="text-center py-16"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <BookOpen className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">{t('blog.noResults')}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/5 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto text-center">
          <Mail className="w-10 h-10 text-gold-500 mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-3">
            {t('blog.newsletter.title')}
          </h2>
          <p className="text-gray-300 mb-8">{t('blog.newsletter.subtitle')}</p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder={t('blog.newsletter.placeholder') as string}
              className="flex-1 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all"
            />
            <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 font-bold hover:shadow-lg hover:shadow-gold-500/25 transition-all whitespace-nowrap">
              {t('blog.newsletter.button')}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">{t('blog.newsletter.privacy')}</p>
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
