'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Lightbulb,
  Newspaper,
  Share2,
  Star,
  TrendingUp,
  User,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import { isExternalUrlSafe } from '@/lib/security/safeUrl'
import toast from 'react-hot-toast'

interface BlogPost {
  id: string
  title: string
  slug: string
  category: string
  excerpt: string
  content: string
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

const categoryIcons: Record<string, typeof BookOpen> = {
  successStories: Star,
  insights: Lightbulb,
  tips: TrendingUp,
  news: Newspaper,
}

const userTypeLabels: Record<string, { en: string; fr: string }> = {
  entrepreneur: { en: 'Entrepreneur', fr: 'Entrepreneur' },
  investor: { en: 'Investor', fr: 'Investisseur' },
  professional: { en: 'Professional', fr: 'Professionnel' },
  company: { en: 'Company', fr: 'Entreprise' },
}

const PROSE_CLASSES = `prose prose-invert prose-lg max-w-none
  prose-headings:text-white prose-headings:font-display
  prose-p:text-gray-300 prose-p:leading-relaxed
  prose-a:text-gold-500 prose-a:no-underline hover:prose-a:text-gold-400
  prose-strong:text-white
  prose-li:text-gray-300
  prose-blockquote:border-gold-500 prose-blockquote:text-gray-300`

function formatDate(dateStr: string, locale: string) {
  return new Date(dateStr).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t, locale } = useTranslation()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([])

  useEffect(() => {
    if (!slug) return
    const supabase = createClient()

    supabase
      .from('blog_posts')
      .select('id, title, slug, category, excerpt, content, author_name, author_avatar_url, author_user_type, author_company, author_is_verified, user_id, cover_image_url, read_time, featured, published_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setPost(data as BlogPost)
          supabase
            .from('blog_posts')
            .select('id, title, slug, category, excerpt, author_name, author_avatar_url, author_user_type, author_company, author_is_verified, user_id, read_time, featured, published_at')
            .eq('status', 'published')
            .eq('category', data.category)
            .neq('id', data.id)
            .order('published_at', { ascending: false })
            .limit(3)
            .then(({ data: related }) => {
              if (related) setRelatedPosts(related as BlogPost[])
            })
        }
        setLoading(false)
      })
  }, [slug])

  const isAdminPost = !post?.user_id
  const authorTypeLabel = post?.author_user_type
    ? userTypeLabels[post.author_user_type]?.[locale as 'en' | 'fr'] || post.author_user_type
    : null

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: post?.title, url })
    } else {
      await navigator.clipboard.writeText(url)
      toast.success(locale === 'fr' ? 'Lien copié !' : 'Link copied!')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
        <PublicNav />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-gold-500" />
        </div>
        <PublicFooter />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
        <PublicNav />
        <div className="flex flex-col items-center justify-center h-[60vh] px-4">
          <BookOpen className="w-16 h-16 text-gray-500 mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">{t('blog.postNotFound')}</h1>
          <p className="text-gray-400 mb-6">{t('blog.postNotFoundDesc')}</p>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-gold-500 hover:text-gold-400 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('blog.backToBlog')}
          </Link>
        </div>
        <PublicFooter />
      </div>
    )
  }

  const CatIcon = categoryIcons[post.category] || BookOpen

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Breadcrumb */}
      <div className="pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">{t('breadcrumbs.home')}</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/blog" className="hover:text-white transition-colors">{t('breadcrumbs.blog')}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium line-clamp-1">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Article */}
      <article className="pt-8 pb-20 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Category + Featured */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/10 text-gold-500 text-xs font-semibold uppercase tracking-wider">
              <CatIcon className="w-3.5 h-3.5" />
              {t(`blog.categories.${post.category}`)}
            </span>
            {post.featured && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold-500/20 text-gold-400 text-xs font-semibold">
                <Star className="w-3 h-3 fill-gold-400" />
                {t('blog.featured')}
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white mb-8 leading-tight">
            {post.title}
          </h1>

          {/* Author Card — Professional Identity */}
          <div className="flex items-center justify-between mb-8 pb-8 border-b border-white/10">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              {isAdminPost ? (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-gold-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  A
                </div>
              ) : post.author_avatar_url ? (
                <img
                  src={post.author_avatar_url}
                  alt={post.author_name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-gold-500/30 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-500/20 to-primary-500/20 border border-white/20 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {post.author_name.charAt(0).toUpperCase()}
                </div>
              )}

              {/* Author Info */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold text-base">
                    {isAdminPost ? 'AfroConnect Team' : post.author_name}
                  </span>
                  {(isAdminPost || post.author_is_verified) && (
                    <BadgeCheck className="w-4 h-4 text-blue-400" />
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400 mt-0.5">
                  {isAdminPost ? (
                    <span>{locale === 'fr' ? 'Publication officielle' : 'Official Publication'}</span>
                  ) : (
                    <>
                      {authorTypeLabel && (
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {authorTypeLabel}
                        </span>
                      )}
                      {post.author_company && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-gray-500" />
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {post.author_company}
                          </span>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Meta + Share */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-4 text-sm text-gray-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(post.published_at, locale)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {post.read_time}
                </span>
              </div>
              <button
                onClick={handleShare}
                className="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-gold-500 transition-colors"
                title="Share"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile meta */}
          <div className="sm:hidden flex items-center gap-4 text-sm text-gray-400 mb-6">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(post.published_at, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {post.read_time}
            </span>
          </div>

          {/* Cover Image */}
          {isExternalUrlSafe(post.cover_image_url) && (
            <div className="mb-10 rounded-2xl overflow-hidden">
              <img
                src={post.cover_image_url!}
                alt={post.title}
                className="w-full h-auto max-h-[500px] object-cover"
              />
            </div>
          )}

          {/* Excerpt */}
          <p className="text-xl text-gray-200 leading-relaxed mb-10 font-medium">
            {post.excerpt}
          </p>

          {/* Content. Member-submitted posts render as text — rendering them as
              HTML would let an approved post run scripts for every reader.
              Official posts come from the admin editor, which authors HTML. */}
          {isAdminPost ? (
            <div
              className={PROSE_CLASSES}
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          ) : (
            <div className={PROSE_CLASSES}>
              {post.content
                .split(/\n{2,}/)
                .map((para) => para.trim())
                .filter(Boolean)
                .map((para, i) => (
                  <p key={i} className="whitespace-pre-line">{para}</p>
                ))}
            </div>
          )}

          {/* Author Bio Card (for user posts) */}
          {!isAdminPost && (
            <div className="mt-12 bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-4">
                {post.author_avatar_url ? (
                  <img
                    src={post.author_avatar_url}
                    alt={post.author_name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-gold-500/30 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold-500/20 to-primary-500/20 border border-white/20 flex items-center justify-center text-white font-bold text-xl shrink-0">
                    {post.author_name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-1">
                    {locale === 'fr' ? 'Écrit par' : 'Written by'}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold text-lg">{post.author_name}</span>
                    {post.author_is_verified && <BadgeCheck className="w-5 h-5 text-blue-400" />}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                    {authorTypeLabel && <span>{authorTypeLabel}</span>}
                    {post.author_company && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-gray-500" />
                        <span>{post.author_company}</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {locale === 'fr' ? 'Membre AfroConnect' : 'AfroConnect Member'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Back to Blog */}
          <div className="mt-10 pt-8 border-t border-white/10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-gold-500 hover:text-gold-400 font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('blog.backToBlog')}
            </Link>
          </div>
        </motion.div>
      </article>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 pb-20">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-display font-bold text-white mb-8">{t('blog.relatedPosts')}</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {relatedPosts.map((rp) => {
                const Icon = categoryIcons[rp.category] || BookOpen
                const rpIsAdmin = !rp.user_id
                return (
                  <Link
                    key={rp.id}
                    href={`/blog/${rp.slug}`}
                    className="group bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-gold-500/40 transition-all"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-4 h-4 text-gold-500" />
                      <span className="text-gold-500 text-xs font-semibold uppercase">{t(`blog.categories.${rp.category}`)}</span>
                    </div>
                    <h3 className="text-white font-bold mb-2 group-hover:text-gold-100 transition-colors line-clamp-2">{rp.title}</h3>
                    <p className="text-gray-400 text-sm line-clamp-2 mb-4">{rp.excerpt}</p>
                    <div className="flex items-center gap-2 mt-auto">
                      {rpIsAdmin ? (
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-gold-500 flex items-center justify-center text-white text-xs font-bold shrink-0">A</div>
                      ) : rp.author_avatar_url ? (
                        <img src={rp.author_avatar_url} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-gold-500/20 flex items-center justify-center text-white text-xs font-bold shrink-0">{rp.author_name.charAt(0)}</div>
                      )}
                      <span className="text-xs text-gray-400 truncate">{rpIsAdmin ? 'AfroConnect Team' : rp.author_name}</span>
                      {(rpIsAdmin || rp.author_is_verified) && <BadgeCheck className="w-3 h-3 text-blue-400 shrink-0" />}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <PublicFooter />
    </div>
  )
}
