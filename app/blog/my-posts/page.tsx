'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

interface UserPost {
  id: string
  title: string
  slug: string
  category: string
  excerpt: string
  cover_image_url: string | null
  status: string
  moderation_note: string | null
  published_at: string | null
  created_at: string
}

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string }> = {
  draft: { icon: Edit3, color: 'text-gray-400', bg: 'bg-gray-500/10 border-gray-500/20' },
  pending_review: { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  published: { icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
  archived: { icon: BookOpen, color: 'text-gray-500', bg: 'bg-gray-600/10 border-gray-600/20' },
  rejected: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
}

export default function MyPostsPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const supabase = createClient()

  const [posts, setPosts] = useState<UserPost[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [isVerified, setIsVerified] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
        return
      }

      const { data, error } = await supabase.rpc('user_list_blog_posts')
      if (error) {
        // Previously swallowed: members saw an empty list instead of a problem.
        console.error('Failed to load posts:', error.message)
        setLoadError(true)
      } else if (data) {
        setPosts(data as UserPost[])
      }

      const { data: p } = await supabase
        .from('profiles')
        .select('is_verified')
        .eq('id', user.id)
        .maybeSingle()
      setIsVerified(Boolean(p?.is_verified))

      setLoading(false)
    }
    load()
  }, [])

  const handleDelete = async (post: UserPost) => {
    if (!confirm(t('blog.myPosts.deleteConfirm') as string)) return
    try {
      const { error } = await supabase.rpc('user_delete_blog_post', { p_post_id: post.id })
      if (error) throw error
      setPosts((prev) => prev.filter((p) => p.id !== post.id))
      toast.success(t('blog.myPosts.deleted') as string)
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete')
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
            <span className="text-white font-medium">{t('blog.myPosts.title')}</span>
          </nav>
        </div>
      </div>

      {/* Header */}
      <section className="pt-8 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">{t('blog.myPosts.title')}</h1>
            <p className="text-gray-400 mt-1">{t('blog.myPosts.subtitle')}</p>
          </div>
          <Link
            href="/blog/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 font-bold hover:shadow-lg hover:shadow-gold-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            {t('blog.create.title')}
          </Link>
        </div>
      </section>

      {/* Could not reach the server: say so rather than show an empty list */}
      {loadError && (
        <section className="px-4 sm:px-6 lg:px-8 pb-6">
          <div className="max-w-4xl mx-auto bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-red-300 font-semibold text-sm">{t('blog.myPosts.loadFailed')}</p>
              <p className="text-red-200/70 text-sm mt-0.5">{t('blog.myPosts.loadFailedDesc')}</p>
            </div>
          </div>
        </section>
      )}

      {/* Verification is required to publish, so say it before they write */}
      {!loadError && !isVerified && (
        <section className="px-4 sm:px-6 lg:px-8 pb-6">
          <div className="max-w-4xl mx-auto bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex items-start gap-3">
            <BadgeCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-blue-300 font-semibold text-sm">{t('blog.myPosts.verifyRequired')}</p>
              <p className="text-blue-200/70 text-sm mt-0.5">{t('blog.myPosts.verifyRequiredDesc')}</p>
            </div>
            <Link
              href="/settings/verification"
              className="shrink-0 px-4 py-2 rounded-lg bg-blue-500/20 text-blue-200 text-sm font-semibold hover:bg-blue-500/30 transition-colors"
            >
              {t('blog.myPosts.verifyCta')}
            </Link>
          </div>
        </section>
      )}

      {/* Posts List */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-4xl mx-auto">
          {posts.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
              <BookOpen className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">{t('blog.myPosts.noPosts')}</h2>
              <p className="text-gray-400 mb-6">{t('blog.myPosts.noPostsDesc')}</p>
              <Link
                href="/blog/create"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 font-bold"
              >
                <Plus className="w-4 h-4" />
                {t('blog.create.title')}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post, i) => {
                const sc = statusConfig[post.status] || statusConfig.draft
                const StatusIcon = sc.icon
                const canEdit = post.status === 'draft' || post.status === 'rejected'
                return (
                  <motion.div
                    key={post.id}
                    className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-all"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${sc.bg} ${sc.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {t(`blog.myPosts.status.${post.status}`)}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(post.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">{post.title}</h3>
                        <p className="text-sm text-gray-400 line-clamp-2">{post.excerpt}</p>

                        {post.status === 'rejected' && post.moderation_note && (
                          <div className="mt-3 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                            <p className="text-xs text-red-400 font-medium mb-1">{t('blog.myPosts.rejectionReason')}</p>
                            <p className="text-sm text-red-300">{post.moderation_note}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {post.status === 'published' && (
                          <Link
                            href={`/blog/${post.slug}`}
                            className="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-green-400 transition-colors"
                            title={t('blog.myPosts.view') as string}
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        )}
                        {canEdit && (
                          <Link
                            href={`/blog/edit/${post.id}`}
                            className="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-blue-400 transition-colors"
                            title={t('common.edit') as string}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
                        )}
                        {canEdit && (
                          <button
                            onClick={() => handleDelete(post)}
                            className="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors"
                            title={t('common.delete') as string}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  )
}
