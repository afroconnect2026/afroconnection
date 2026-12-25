'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChevronRight,
  Lightbulb,
  Mail,
  MessageSquare,
  Newspaper,
  PenSquare,
  Sparkles,
  Star,
  TrendingUp,
  UserPlus,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import { isExternalUrlSafe } from '@/lib/security/safeUrl'

interface BlogPost {
  id: string
  title: string
  slug: string
  category: string
  excerpt: string
  author_name: string
  author_avatar_url: string | null
  author_user_type: string | null
  author_company: string | null
  author_is_verified: boolean
  user_id: string | null
  cover_image_url: string | null
  read_time: string
  featured: boolean
  published_at: string
}

const fallbackMeta = [
  { id: '1', category: 'successStories', slug: 'lagos-startup-series-a-afroconnect', published_at: '2026-12-10', read_time: '5 min', featured: true },
  { id: '2', category: 'insights', slug: 'fintech-east-africa-investors', published_at: '2026-12-05', read_time: '8 min', featured: false },
  { id: '3', category: 'tips', slug: 'optimize-afroconnect-profile', published_at: '2026-11-28', read_time: '4 min', featured: false },
  { id: '4', category: 'successStories', slug: 'kigali-london-cross-border-partnership', published_at: '2026-11-20', read_time: '6 min', featured: false },
  { id: '5', category: 'news', slug: 'afroconnect-bilingual-english-french', published_at: '2026-11-17', read_time: '3 min', featured: false },
  { id: '6', category: 'insights', slug: 'understanding-investment-stages-african-founders', published_at: '2026-11-10', read_time: '7 min', featured: false },
]

const categoryIcons: Record<string, typeof BookOpen> = {
  successStories: Star,
  insights: Lightbulb,
  tips: TrendingUp,
  news: Newspaper,
}

function formatDate(dateStr: string, locale: string) {
  return new Date(dateStr).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function AuthorBadge({ post, size = 'sm' }: { post: BlogPost; size?: 'sm' | 'md' }) {
  const isAdmin = !post.user_id
  const dim = size === 'md' ? 'w-8 h-8' : 'w-6 h-6'
  const textSize = size === 'md' ? 'text-sm' : 'text-xs'

  return (
    <div className="flex items-center gap-2">
      {isAdmin ? (
        <div className={`${dim} rounded-full bg-gradient-to-br from-primary-500 to-gold-500 flex items-center justify-center text-white text-xs font-bold shrink-0`}>A</div>
      ) : post.author_avatar_url ? (
        <img src={post.author_avatar_url} alt="" className={`${dim} rounded-full object-cover border border-gold-500/20 shrink-0`} />
      ) : (
        <div className={`${dim} rounded-full bg-gold-500/20 border border-white/10 flex items-center justify-center text-white text-xs font-bold shrink-0`}>
          {post.author_name.charAt(0).toUpperCase()}
        </div>
      )}
      <span className={`${textSize} text-gray-400 truncate`}>
        {isAdmin ? 'AfroConnect Team' : post.author_name}
      </span>
      {(isAdmin || post.author_is_verified) && (
        <BadgeCheck className="w-3 h-3 text-blue-400 shrink-0" />
      )}
    </div>
  )
}

export default function BlogPage() {
  const { t, locale } = useTranslation()
  const [activeCategory, setActiveCategory] = useState('all')
  const [dbStories, setDbStories] = useState<BlogPost[] | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setIsLoggedIn(true)
    })
    supabase
      .from('blog_posts')
      .select('id, title, slug, category, excerpt, author_name, author_avatar_url, author_user_type, author_company, author_is_verified, user_id, cover_image_url, read_time, featured, published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setDbStories(data as BlogPost[])
        }
      })
  }, [])

  const stories: BlogPost[] = dbStories ?? fallbackMeta.map((m) => ({
    ...m,
    title: t(`blog.fallback.${m.id}.title`) as string,
    excerpt: t(`blog.fallback.${m.id}.excerpt`) as string,
    author_name: 'AfroConnect Team',
    author_avatar_url: null,
    author_user_type: null,
    author_company: null,
    author_is_verified: true,
    user_id: null,
    cover_image_url: null,
  }))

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

          {/* Logged-in users: write from your account */}
          {isLoggedIn && (
            <div className="mt-8">
              <Link
                href="/blog/create"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 font-bold hover:shadow-lg hover:shadow-gold-500/25 transition-all"
              >
                <PenSquare className="w-4 h-4" />
                {t('blog.writePost')}
              </Link>
            </div>
          )}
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
            <Link href={`/blog/${featured.slug}`} className="block bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-3xl overflow-hidden hover:border-gold-500/40 transition-all group">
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
                  <div className="flex items-center gap-4">
                    <AuthorBadge post={featured} size="md" />
                    <span className="text-sm text-gray-500">{formatDate(featured.published_at, locale)}</span>
                    <span className="text-sm text-gray-500">{featured.read_time}</span>
                  </div>
                  <span className="inline-flex items-center gap-2 text-gold-500 font-semibold text-sm group-hover:text-gold-400 transition-colors">
                    {t('blog.readMore')} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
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
                    <Link key={story.id} href={`/blog/${story.slug}`}>
                      <motion.div
                        className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 hover:border-gold-500/40 transition-all h-full flex flex-col"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                      >
                        {/* Cover Image (if present) */}
                        {isExternalUrlSafe(story.cover_image_url) && (
                          <div className="h-40 overflow-hidden">
                            <img src={story.cover_image_url!} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          </div>
                        )}
                        {!isExternalUrlSafe(story.cover_image_url) && (
                          <div className={`h-1.5 bg-gradient-to-r ${
                            story.category === 'successStories' ? 'from-gold-500 to-gold-600' :
                            story.category === 'insights' ? 'from-blue-500 to-blue-600' :
                            story.category === 'tips' ? 'from-primary-500 to-primary-600' :
                            'from-purple-500 to-purple-600'
                          }`} />
                        )}
                        <div className="p-6 flex flex-col flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <Icon className="w-4 h-4 text-gold-500" />
                            <span className="text-gold-500 text-xs font-semibold uppercase tracking-wider">
                              {t(`blog.categories.${story.category}`)}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-white mb-2 group-hover:text-gold-100 transition-colors line-clamp-2">
                            {story.title}
                          </h3>
                          <p className="text-sm text-gray-300 mb-4 leading-relaxed line-clamp-3 flex-1">{story.excerpt}</p>

                          {/* Author + Meta */}
                          <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                            <AuthorBadge post={story} />
                            <span className="text-xs text-gray-500">{formatDate(story.published_at, locale)}</span>
                          </div>
                        </div>
                      </motion.div>
                    </Link>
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

      {/* CTA — different for logged-in vs anonymous */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <MessageSquare className="w-12 h-12 text-gold-500 mx-auto mb-6" />
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            {t('blog.form.title')}
          </h2>
          <p className="text-lg text-white/90 mb-8">
            {locale === 'fr'
              ? 'Vous êtes entrepreneur, investisseur ou professionnel ? Partagez vos réussites et vos idées avec la communauté AfroConnect.'
              : 'Are you an entrepreneur, investor, or professional? Share your achievements and insights with the AfroConnect community.'}
          </p>
          {isLoggedIn ? (
            <Link
              href="/blog/create"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
            >
              <PenSquare className="w-5 h-5" />
              {t('blog.writePost')}
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-gold-500/50 hover:scale-105 transition-all shadow-xl"
            >
              <UserPlus className="w-5 h-5" />
              {t('blog.shareStory')}
              <ArrowRight className="w-5 h-5" />
            </Link>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
