'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { rpc, describeError } from '@/lib/admin'
import { uploadCoverImage, removeCoverImage, COVER_ACCEPT_ATTR } from '@/lib/blogImage'
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Edit3,
  Eye,
  Lightbulb,
  MessageSquare,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  TrendingUp,
  User,
  X,
  BadgeCheck,
  Loader2,
  Image as ImageIcon,
  XCircle,
} from 'lucide-react'

interface BlogPost {
  id: string
  title: string
  slug: string
  category: string
  excerpt: string
  content?: string
  author_name: string
  cover_image_url?: string
  read_time: string
  featured: boolean
  status: string
  user_id?: string | null
  author_avatar_url?: string | null
  author_user_type?: string | null
  author_company?: string | null
  author_is_verified?: boolean
  moderation_note?: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

const categoryLabels: Record<string, string> = {
  successStories: 'Success Stories',
  insights: 'Insights',
  tips: 'Tips & Advice',
  news: 'Platform News',
}

const categoryIcons: Record<string, typeof Star> = {
  successStories: Star,
  insights: Lightbulb,
  tips: TrendingUp,
  news: Newspaper,
}

const statusColors: Record<string, string> = {
  draft: 'bg-yellow-100 text-yellow-800',
  published: 'bg-green-100 text-green-800',
  archived: 'bg-gray-100 text-gray-700',
  pending_review: 'bg-orange-100 text-orange-800',
  rejected: 'bg-red-100 text-red-800',
}

const UPLOAD_ERRORS: Record<string, string> = {
  notSignedIn: 'Please sign in again before uploading an image.',
  tooLarge: 'Image must be under 5MB.',
  unsupportedType: 'Use a JPG, PNG, WebP or GIF image.',
  heic: "iPhone HEIC photos aren't supported. Save the photo as JPG first.",
  bucketMissing: "Image storage isn't set up yet. Create the 'public-uploads' bucket.",
  notAllowed: "You don't have permission to upload images.",
  failed: 'Image upload failed. Please try again.',
}

const EMPTY_FORM = {
  title: '',
  category: 'successStories',
  excerpt: '',
  content: '',
  author_name: 'AfroConnect Team',
  cover_image_url: '' as string,
  read_time: '5 min read',
  featured: false,
  status: 'draft',
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterSource, setFilterSource] = useState<'all' | 'member' | 'team'>('all')
  const [showEditor, setShowEditor] = useState(false)
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  // Path uploaded during this editing session, so replacing the image does not
  // orphan the previous file. A cover already saved on the post is left alone.
  const uploadedPathRef = useRef<string | null>(null)

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setSaveError(UPLOAD_ERRORS.notSignedIn)
      return
    }

    setSaving(false)
    setSaveError(null)
    setUploading(true)

    const previousPath = uploadedPathRef.current
    const result = await uploadCoverImage(supabase, user.id, file)

    if (!result.ok) {
      if (result.detail) console.error('Cover upload failed:', result.detail)
      setSaveError(UPLOAD_ERRORS[result.code] || UPLOAD_ERRORS.failed)
      setUploading(false)
      return
    }

    uploadedPathRef.current = result.path
    setForm((prev) => ({ ...prev, cover_image_url: result.url }))
    setUploading(false)
    if (previousPath) removeCoverImage(supabase, previousPath)
  }

  const handleCoverRemove = () => {
    const path = uploadedPathRef.current
    uploadedPathRef.current = null
    setForm((prev) => ({ ...prev, cover_image_url: '' }))
    if (path) removeCoverImage(supabase, path)
  }

  const [moderatingId, setModeratingId] = useState<string | null>(null)
  const [moderationNote, setModerationNote] = useState('')
  const [moderating, setModerating] = useState(false)
  const supabase = createClient()

  const fetchPosts = useCallback(async () => {
    setRefreshing(true)
    setError(null)
    try {
      const data = await rpc<BlogPost[]>('admin_list_blog_posts')
      setPosts(data || [])
    } catch (err: any) {
      setError(describeError(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const openCreate = () => {
    setEditingPost(null)
    uploadedPathRef.current = null
    setForm(EMPTY_FORM)
    setSaveError(null)
    setShowEditor(true)
  }

  const openEdit = async (post: BlogPost) => {
    setSaveError(null)
    try {
      const data = await rpc<BlogPost[]>('admin_get_blog_post', { p_post_id: post.id })
      const full = data?.[0]
      if (full) {
        setEditingPost(full)
        uploadedPathRef.current = null
        setForm({
          title: full.title,
          category: full.category,
          excerpt: full.excerpt,
          content: full.content || '',
          author_name: full.author_name,
          cover_image_url: full.cover_image_url || '',
          read_time: full.read_time,
          featured: full.featured,
          status: full.status,
        })
        setShowEditor(true)
      }
    } catch (err: any) {
      setError(describeError(err))
    }
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.excerpt.trim()) {
      setSaveError('Title and excerpt are required.')
      return
    }
    setSaving(true)
    setSaveError(null)
    try {
      if (editingPost) {
        await rpc('admin_update_blog_post', {
          p_post_id: editingPost.id,
          p_title: form.title,
          p_category: form.category,
          p_excerpt: form.excerpt,
          p_content: form.content,
          p_author_name: form.author_name,
          p_cover_image_url: form.cover_image_url.trim(),
          p_read_time: form.read_time,
          p_featured: form.featured,
          p_status: form.status,
        })
      } else {
        await rpc('admin_create_blog_post', {
          p_title: form.title,
          p_category: form.category,
          p_excerpt: form.excerpt,
          p_content: form.content,
          p_author_name: form.author_name,
          p_cover_image_url: form.cover_image_url.trim(),
          p_read_time: form.read_time,
          p_featured: form.featured,
          p_status: form.status,
        })
      }
      uploadedPathRef.current = null
      setShowEditor(false)
      fetchPosts()
    } catch (err: any) {
      setSaveError(describeError(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return
    try {
      await rpc('admin_delete_blog_post', { p_post_id: post.id })
      fetchPosts()
    } catch (err: any) {
      setError(describeError(err))
    }
  }

  const togglePublish = async (post: BlogPost) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published'
    try {
      await rpc('admin_update_blog_post', {
        p_post_id: post.id,
        p_status: newStatus,
      })
      fetchPosts()
    } catch (err: any) {
      setError(describeError(err))
    }
  }

  const toggleFeatured = async (post: BlogPost) => {
    try {
      await rpc('admin_update_blog_post', {
        p_post_id: post.id,
        p_featured: !post.featured,
      })
      fetchPosts()
    } catch (err: any) {
      setError(describeError(err))
    }
  }

  const handleModerate = async (postId: string, action: 'approve' | 'reject') => {
    setModerating(true)
    try {
      await rpc('admin_moderate_blog_post', {
        p_post_id: postId,
        p_action: action,
        p_note: action === 'reject' ? moderationNote.trim() || null : null,
      })
      setModeratingId(null)
      setModerationNote('')
      fetchPosts()
    } catch (err: any) {
      setError(describeError(err))
    } finally {
      setModerating(false)
    }
  }

  const pendingPosts = posts.filter((p) => p.status === 'pending_review')

  const memberPosts = posts.filter((p) => p.user_id)

  const filtered = posts.filter((p) => {
    if (filterStatus !== 'all' && p.status !== filterStatus) return false
    if (filterSource === 'member' && !p.user_id) return false
    if (filterSource === 'team' && p.user_id) return false
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-blue-600" />
            Blog Management
          </h1>
          <p className="text-gray-500 mt-1">Create, edit and publish blog posts and stories</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchPosts}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Post
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* The two ways a post reaches the blog */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4 text-indigo-600" />
            <p className="font-semibold text-indigo-900 text-sm">Member submissions</p>
          </div>
          <p className="text-indigo-800 text-xs leading-relaxed">
            Members write from their account at <span className="font-mono">/blog/my-posts</span>. A post
            arrives here as <span className="font-medium">Pending Review</span> carrying the author's real
            name, role, company and verified status. It stays private until you approve it.
          </p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <p className="font-semibold text-amber-900 text-sm">AfroConnect Team posts</p>
          </div>
          <p className="text-amber-800 text-xs leading-relaxed">
            Use <span className="font-medium">New Post</span> above. These publish under the
            AfroConnect Team byline, skip review, and accept HTML in the content field.
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total Posts', value: posts.length, color: 'text-blue-600' },
          { label: 'Pending Review', value: pendingPosts.length, color: 'text-orange-600' },
          { label: 'Published', value: posts.filter(p => p.status === 'published').length, color: 'text-green-600' },
          { label: 'Member Posts', value: memberPosts.length, color: 'text-indigo-600' },
          { label: 'Featured', value: posts.filter(p => p.featured).length, color: 'text-purple-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Pending Review Section */}
      {pendingPosts.length > 0 && (
        <div className="mb-6 bg-orange-50 border border-orange-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg font-bold text-orange-800">
              {pendingPosts.length} Post{pendingPosts.length !== 1 ? 's' : ''} Awaiting Review
            </h2>
          </div>
          <div className="space-y-3">
            {pendingPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-lg border border-orange-200 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900">{post.title}</p>
                      {post.user_id ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                          <User className="w-3 h-3" />
                          Member submission
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">
                          AfroConnect Team
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      By {post.author_name}
                      {post.author_user_type && ` · ${post.author_user_type}`}
                      {post.author_company && ` · ${post.author_company}`}
                      {' · '}{new Date(post.created_at).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{post.excerpt}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleModerate(post.id, 'approve')}
                      disabled={moderating}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve
                    </button>
                    {moderatingId === post.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={moderationNote}
                          onChange={(e) => setModerationNote(e.target.value)}
                          placeholder="Reason for rejection..."
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-48 focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                        <button
                          onClick={() => handleModerate(post.id, 'reject')}
                          disabled={moderating}
                          className="px-3 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => { setModeratingId(null); setModerationNote('') }}
                          className="p-2 text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setModeratingId(post.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-100 text-red-700 text-sm font-medium hover:bg-red-200 transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'pending_review', 'published', 'draft', 'rejected', 'archived'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterStatus === s
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {s.replace('_', ' ').replace(/^./, (c) => c.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      {/* Who wrote it: members post through their account, the team posts here */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-sm text-gray-500 mr-1">Author:</span>
        {([
          { key: 'all', label: 'Everyone', count: posts.length },
          { key: 'member', label: 'Member submissions', count: memberPosts.length },
          { key: 'team', label: 'AfroConnect Team', count: posts.length - memberPosts.length },
        ] as const).map((o) => (
          <button
            key={o.key}
            onClick={() => setFilterSource(o.key)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filterSource === o.key
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {o.key === 'member' && <User className="w-3.5 h-3.5" />}
            {o.label}
            <span className="text-xs opacity-70">{o.count}</span>
          </button>
        ))}
      </div>

      {/* Posts Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No posts found</p>
            <p className="text-gray-400 text-sm mt-1">
              {posts.length === 0 ? 'Create your first blog post to get started.' : 'Try adjusting your filters.'}
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Post</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Author</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Category</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((post) => {
                const CatIcon = categoryIcons[post.category] || BookOpen
                return (
                  <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        {post.featured && <Star className="w-4 h-4 text-yellow-500 mt-1 shrink-0 fill-yellow-500" />}
                        {post.cover_image_url ? (
                          <img
                            src={post.cover_image_url}
                            alt=""
                            className="w-14 h-10 rounded object-cover border border-gray-200 shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-10 rounded bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0" title="No cover image">
                            <ImageIcon className="w-4 h-4 text-gray-300" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 line-clamp-1">{post.title}</p>
                          <p className="text-gray-400 text-xs mt-0.5 line-clamp-1">{post.excerpt}</p>
                          {post.status === 'rejected' && post.moderation_note && (
                            <p className="text-red-600 text-xs mt-1 line-clamp-1" title={post.moderation_note}>
                              Rejected: {post.moderation_note}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {post.user_id ? (
                        <div className="flex items-center gap-2">
                          {post.author_avatar_url ? (
                            <img src={post.author_avatar_url} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0">
                              {post.author_name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-gray-900 font-medium line-clamp-1 flex items-center gap-1">
                              {post.author_name}
                              {post.author_is_verified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" aria-label="Verified member" />
                              )}
                            </p>
                            <p className="text-gray-400 text-xs line-clamp-1">
                              {post.author_company || post.author_user_type || 'Member'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-amber-400 flex items-center justify-center text-white text-xs font-bold shrink-0">A</div>
                          <div className="min-w-0">
                            <p className="text-gray-900 font-medium line-clamp-1">AfroConnect Team</p>
                            <p className="text-gray-400 text-xs">Official</p>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 text-gray-600">
                        <CatIcon className="w-3.5 h-3.5" />
                        {categoryLabels[post.category]}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[post.status] || 'bg-gray-100 text-gray-700'}`}>
                        {post.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-500">
                      {post.published_at
                        ? new Date(post.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      }
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => toggleFeatured(post)}
                          title={post.featured ? 'Remove from featured' : 'Set as featured'}
                          className={`p-1.5 rounded-lg transition-colors ${
                            post.featured ? 'text-yellow-600 bg-yellow-50 hover:bg-yellow-100' : 'text-gray-400 hover:bg-gray-100'
                          }`}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => togglePublish(post)}
                          title={post.status === 'published' ? 'Unpublish' : 'Publish'}
                          className={`p-1.5 rounded-lg transition-colors ${
                            post.status === 'published' ? 'text-green-600 bg-green-50 hover:bg-green-100' : 'text-gray-400 hover:bg-gray-100'
                          }`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(post)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(post)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-12 px-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mb-12">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">
                {editingPost ? 'Edit Post' : 'Create New Post'}
              </h2>
              <button onClick={() => setShowEditor(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {saveError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{saveError}</div>
              )}

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter post title..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Category + Status Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {Object.entries(categoryLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="published">Published</option>
                    <option value="rejected">Rejected</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Author + Read Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Author Name</label>
                  <input
                    type="text"
                    value={form.author_name}
                    onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Read Time</label>
                  <input
                    type="text"
                    value={form.read_time}
                    onChange={(e) => setForm({ ...form, read_time: e.target.value })}
                    placeholder="e.g. 5 min read"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Cover Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image</label>
                {form.cover_image_url ? (
                  <div className="relative rounded-lg overflow-hidden border border-gray-300">
                    <img src={form.cover_image_url} alt="Cover" className="w-full h-44 object-cover" />
                    <button
                      type="button"
                      onClick={handleCoverRemove}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-black/80"
                      aria-label="Remove cover image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 px-4 py-6 rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:border-blue-500 hover:text-blue-600 cursor-pointer transition-colors">
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4" />
                        <span className="text-sm">Click to upload a cover image</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept={COVER_ACCEPT_ATTR}
                      onChange={handleCoverUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                )}
                <p className="text-xs text-gray-500 mt-1">Max 5MB. JPG, PNG, WebP or GIF.</p>
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt *</label>
                <textarea
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  rows={2}
                  placeholder="Short summary shown on the blog page..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content (HTML)</label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={10}
                  placeholder="<p>Write your article content here...</p>"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y font-mono text-sm"
                />
              </div>

              {/* Featured */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 font-medium">Featured post (shown at top of blog page)</span>
              </label>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowEditor(false)}
                className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : editingPost ? 'Update Post' : 'Create Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
