'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  ChevronRight,
  Clock,
  Eye,
  Image as ImageIcon,
  Loader2,
  Send,
  Shield,
  User,
  UserCircle,
  X,
} from 'lucide-react'
import PublicNav from '@/components/marketing/PublicNav'
import PublicFooter from '@/components/marketing/PublicFooter'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import { screenPost } from '@/lib/moderation'
import { uploadCoverImage, removeCoverImage, COVER_ACCEPT_ATTR } from '@/lib/blogImage'
import toast from 'react-hot-toast'

interface UserProfile {
  full_name: string
  avatar_url: string | null
  user_type: string | null
  company_name: string | null
  is_verified: boolean
}

const userTypeLabels: Record<string, { en: string; fr: string }> = {
  entrepreneur: { en: 'Entrepreneur', fr: 'Entrepreneur' },
  investor: { en: 'Investor', fr: 'Investisseur' },
  professional: { en: 'Professional', fr: 'Professionnel' },
  company: { en: 'Company', fr: 'Entreprise' },
}

export default function CreateBlogPost() {
  const { t, locale } = useTranslation()
  const router = useRouter()
  const supabase = createClient()

  const [userId, setUserId] = useState<string | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('successStories')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  // Path of the file uploaded in this session, so replacing or clearing the
  // cover does not leave an orphan behind in the bucket.
  const uploadedPathRef = useRef<string | null>(null)

  // Why a member cannot post yet, or null once they can.
  type Gate = 'loadFailed' | 'incompleteProfile' | 'unverified' | 'verificationPending'
  const [gate, setGate] = useState<Gate | null>(null)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
        return
      }
      setUserId(user.id)

      const { data: p, error } = await supabase
        .from('profiles')
        .select('full_name, avatar_url, user_type, is_verified')
        .eq('id', user.id)
        .maybeSingle()

      // A failed lookup is not an incomplete profile. Telling a member with a
      // complete profile to go and complete it sends them in a circle.
      if (error) {
        console.error('Profile lookup failed:', error.message)
        setGate('loadFailed')
        setLoading(false)
        return
      }

      // A company's name lives on company_profiles, not profiles. Fetched
      // separately so a missing or empty company profile cannot break the
      // page the way selecting a non-existent column did.
      let companyName: string | null = null
      if (p?.user_type === 'company') {
        const { data: cp } = await supabase
          .from('company_profiles')
          .select('company_name')
          .eq('user_id', user.id)
          .maybeSingle()
        companyName = cp?.company_name || null
      }

      if (p) setProfile({ ...(p as any), company_name: companyName } as UserProfile)

      if (!p || !p.full_name || !p.full_name.trim()) {
        setGate('incompleteProfile')
        setLoading(false)
        return
      }

      if (!p.is_verified) {
        // Distinguish 'never asked' from 'waiting on us', so the page can tell
        // the member whether there is anything left for them to do.
        const { data: request } = await supabase
          .from('verification_requests')
          .select('status')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        setGate(request?.status === 'pending' ? 'verificationPending' : 'unverified')
        setLoading(false)
        return
      }

      setLoading(false)
    }
    load()
  }, [])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Reset the input so picking the same file again still fires a change event.
    e.target.value = ''
    if (!file) return

    setUploading(true)
    const previousPath = uploadedPathRef.current
    const result = await uploadCoverImage(supabase, userId, file)

    if (!result.ok) {
      if (result.detail) console.error('Cover upload failed:', result.detail)
      toast.error(t(`blog.create.upload.${result.code}`) as string)
      setUploading(false)
      return
    }

    uploadedPathRef.current = result.path
    setCoverUrl(result.url)
    setUploading(false)
    if (previousPath) removeCoverImage(supabase, previousPath)
  }

  const handleRemoveImage = () => {
    const path = uploadedPathRef.current
    uploadedPathRef.current = null
    setCoverUrl(null)
    if (path) removeCoverImage(supabase, path)
  }

  const handleSubmit = async () => {
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      toast.error(t('blog.create.fillRequired') as string)
      return
    }

    if (screenPost({ title, excerpt, content })) {
      toast.error(t('blog.create.contentViolation') as string)
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.rpc('user_create_blog_post', {
        p_title: title.trim(),
        p_category: category,
        p_excerpt: excerpt.trim(),
        p_content: content.trim(),
        p_cover_image_url: coverUrl,
      })

      if (error) throw error

      toast.success(t('blog.create.submitted') as string)
      router.push('/blog/my-posts')
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit')
    } finally {
      setSubmitting(false)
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

  if (gate) {
    const fr = locale === 'fr'
    const copy = {
      loadFailed: {
        icon: AlertCircle,
        tone: 'text-red-400 bg-red-500/10 border-red-500/20',
        title: fr ? 'Impossible de charger votre profil' : 'We could not load your profile',
        body: fr
          ? "Un probleme technique nous empeche de verifier votre compte. Veuillez reessayer dans un instant."
          : 'A technical problem stopped us from checking your account. Please try again in a moment.',
        action: null,
      },
      incompleteProfile: {
        icon: UserCircle,
        tone: 'text-gold-400 bg-gold-500/10 border-gold-500/20',
        title: fr ? 'Completez votre profil' : 'Complete your profile',
        body: fr
          ? "Votre nom complet apparait sur chaque article que vous publiez. Ajoutez-le a votre profil pour continuer."
          : 'Your full name appears on every article you publish. Add it to your profile to continue.',
        action: { href: '/profile', label: fr ? 'Aller a mon profil' : 'Go to my profile' },
      },
      unverified: {
        icon: BadgeCheck,
        tone: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
        title: fr ? 'Verification requise' : 'Verification required',
        body: fr
          ? "Seuls les membres verifies peuvent publier sur le blog. La verification confirme votre identite, afin que les lecteurs sachent exactement qui ecrit. Elle est gratuite et ne prend que quelques minutes."
          : 'Only verified members can publish on the blog. Verification confirms who you are, so readers know exactly who is writing. It is free and takes a few minutes.',
        action: { href: '/settings/verification', label: fr ? 'Demander la verification' : 'Request verification' },
      },
      verificationPending: {
        icon: Clock,
        tone: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
        title: fr ? 'Verification en cours' : 'Verification in review',
        body: fr
          ? "Votre demande de verification est en cours d'examen. Des qu'elle sera approuvee, vous pourrez publier des articles ici."
          : 'Your verification request is being reviewed. As soon as it is approved you will be able to publish articles here.',
        action: { href: '/settings/verification', label: fr ? 'Voir ma demande' : 'View my request' },
      },
    }[gate]

    const GateIcon = copy.icon

    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
        <PublicNav />
        <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg mx-auto text-center">
            <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto mb-6 ${copy.tone}`}>
              <GateIcon className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-display font-bold text-white mb-3">{copy.title}</h1>
            <p className="text-gray-400 leading-relaxed mb-8">{copy.body}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {copy.action && (
                <Link
                  href={copy.action.href}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 font-bold hover:shadow-lg hover:shadow-gold-500/25 transition-all"
                >
                  {copy.action.label}
                </Link>
              )}
              <Link
                href="/blog"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:bg-white/5 transition-colors"
              >
                {fr ? 'Retour au blog' : 'Back to the blog'}
              </Link>
            </div>
          </div>
        </section>
        <PublicFooter />
      </div>
    )
  }

  const authorTypeLabel = profile?.user_type
    ? userTypeLabels[profile.user_type]?.[locale as 'en' | 'fr'] || profile.user_type
    : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900">
      <PublicNav />

      {/* Breadcrumb */}
      <div className="pt-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">{t('breadcrumbs.home')}</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/blog" className="hover:text-white transition-colors">{t('breadcrumbs.blog')}</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/blog/my-posts" className="hover:text-white transition-colors">{t('blog.myPosts.title')}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('blog.create.title')}</span>
          </nav>
        </div>
      </div>

      {/* Form */}
      <section className="pt-8 pb-20 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-display font-bold text-white mb-2">
            {t('blog.create.title')}
          </h1>
          <p className="text-gray-400 mb-8">{t('blog.create.subtitle')}</p>

          {/* Author Identity Preview */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6">
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-3">
              {locale === 'fr' ? 'Publication en tant que' : 'Publishing as'}
            </p>
            <div className="flex items-center gap-4">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-gold-500/30 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-500/20 to-primary-500/20 border border-white/20 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {profile?.full_name?.charAt(0).toUpperCase() || '?'}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">{profile?.full_name}</span>
                  {profile?.is_verified && <BadgeCheck className="w-4 h-4 text-blue-400" />}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400 mt-0.5">
                  {authorTypeLabel && (
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {authorTypeLabel}
                    </span>
                  )}
                  {profile?.company_name && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-gray-500" />
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        {profile.company_name}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              {locale === 'fr'
                ? 'Ces informations apparaîtront sur votre article publié.'
                : 'This information will appear on your published post.'}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
            {/* Post Title */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t('blog.create.postTitle')} *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('blog.create.postTitlePlaceholder') as string}
                maxLength={200}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t('blog.form.category')} *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
              >
                <option value="successStories" className="bg-navy-900">{t('blog.categories.successStories')}</option>
                <option value="insights" className="bg-navy-900">{t('blog.categories.insights')}</option>
                <option value="tips" className="bg-navy-900">{t('blog.categories.tips')}</option>
                <option value="news" className="bg-navy-900">{t('blog.categories.news')}</option>
              </select>
            </div>

            {/* Cover Image */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t('blog.create.coverImage')}</label>
              {coverUrl ? (
                <div className="relative rounded-xl overflow-hidden mb-2">
                  <img src={coverUrl} alt="Cover" className="w-full h-48 object-cover" />
                  <button
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-black/80"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-3 px-4 py-8 rounded-xl border-2 border-dashed border-white/20 text-gray-400 hover:border-gold-500/50 hover:text-gold-500 cursor-pointer transition-all">
                  {uploading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <ImageIcon className="w-5 h-5" />
                      <span className="text-sm">{t('blog.create.uploadImage')}</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept={COVER_ACCEPT_ATTR}
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              )}
              <p className="text-xs text-gray-500 mt-1">{t('blog.create.imageHint')}</p>
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t('blog.create.excerpt')} *</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={2}
                maxLength={300}
                placeholder={t('blog.create.excerptPlaceholder') as string}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">{excerpt.length}/300</p>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t('blog.create.content')} *</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={12}
                placeholder={t('blog.create.contentPlaceholder') as string}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 resize-y"
              />
            </div>

            {/* Moderation + Guidelines Notice */}
            <div className="bg-gold-500/10 border border-gold-500/20 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-gold-500 shrink-0" />
                <p className="text-sm text-gold-400 font-medium">
                  {locale === 'fr' ? 'Directives de publication' : 'Publishing Guidelines'}
                </p>
              </div>
              <p className="text-sm text-gold-400/80">{t('blog.create.moderationNotice')}</p>
              <ul className="text-xs text-gold-400/60 space-y-1 ml-6 list-disc">
                <li>{locale === 'fr' ? 'Votre nom, photo et rôle apparaîtront sur l\'article' : 'Your name, photo, and role will appear on the post'}</li>
                <li>{locale === 'fr' ? 'Le contenu violent, sexuel ou offensant est interdit' : 'Violent, sexual, or offensive content is prohibited'}</li>
                <li>{locale === 'fr' ? 'Les articles sont examinés avant publication' : 'Posts are reviewed before publishing'}</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4">
              <Link
                href="/blog/my-posts"
                className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('common.cancel')}
              </Link>
              <button
                onClick={handleSubmit}
                disabled={submitting || !title.trim() || !excerpt.trim() || !content.trim()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-navy-900 font-bold hover:shadow-lg hover:shadow-gold-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? t('blog.create.submitting') : t('blog.create.submit')}
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      <PublicFooter />
    </div>
  )
}
