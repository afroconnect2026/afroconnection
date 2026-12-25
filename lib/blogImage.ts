/**
 * Cover-image uploads for member blog posts.
 *
 * Shared by the create and edit pages so the two cannot drift apart.
 *
 * Two rules this file exists to enforce:
 *
 * 1. The accepted file types must match the bucket's `allowed_mime_types`
 *    (see sql/create-storage-bucket.sql). The pages used to accept `image/*`,
 *    so an iPhone HEIC photo passed the browser check and was then rejected by
 *    Storage, surfacing as a raw error with no explanation.
 *
 * 2. The first folder of the object path must be the uploader's user id. The
 *    storage policies that let an author replace or delete their own file match
 *    on `(storage.foldername(name))[1] = auth.uid()`. The old path began with a
 *    literal "blog/", so those policies never matched and every replaced cover
 *    was orphaned in the bucket.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

export const COVER_BUCKET = 'public-uploads'
export const MAX_COVER_BYTES = 5 * 1024 * 1024

/** Keep in step with the bucket's allowed_mime_types. */
export const ACCEPTED_COVER_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]

/** Value for an <input type="file"> accept attribute. */
export const COVER_ACCEPT_ATTR = ACCEPTED_COVER_TYPES.join(',')

const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export type CoverUploadErrorCode =
  | 'notSignedIn'
  | 'tooLarge'
  | 'unsupportedType'
  | 'heic'
  | 'bucketMissing'
  | 'notAllowed'
  | 'failed'

export type CoverUploadResult =
  | { ok: true; url: string; path: string }
  | { ok: false; code: CoverUploadErrorCode; detail?: string }

/** Turn a Storage error message into something a member can act on. */
function classifyUploadError(message: string): CoverUploadErrorCode {
  const m = (message || '').toLowerCase()
  if (m.includes('bucket not found') || m.includes('bucket does not exist')) return 'bucketMissing'
  if (m.includes('mime') || m.includes('content type')) return 'unsupportedType'
  if (
    m.includes('maximum allowed size') ||
    m.includes('payload too large') ||
    m.includes('entity too large')
  ) {
    return 'tooLarge'
  }
  if (
    m.includes('row-level security') ||
    m.includes('unauthorized') ||
    m.includes('permission') ||
    m.includes('jwt')
  ) {
    return 'notAllowed'
  }
  return 'failed'
}

export async function uploadCoverImage(
  supabase: SupabaseClient,
  userId: string | null,
  file: File
): Promise<CoverUploadResult> {
  if (!userId) return { ok: false, code: 'notSignedIn' }
  if (file.size > MAX_COVER_BYTES) return { ok: false, code: 'tooLarge' }

  const type = (file.type || '').toLowerCase()
  const name = (file.name || '').toLowerCase()

  // Called out separately: HEIC is the default iPhone camera format, so this is
  // the rejection members are most likely to hit, and it has a real fix.
  if (
    type === 'image/heic' ||
    type === 'image/heif' ||
    name.endsWith('.heic') ||
    name.endsWith('.heif')
  ) {
    return { ok: false, code: 'heic' }
  }

  if (!ACCEPTED_COVER_TYPES.includes(type)) return { ok: false, code: 'unsupportedType' }

  const ext = EXT_BY_TYPE[type] || 'jpg'
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const path = `${userId}/blog/${unique}.${ext}`

  const { error } = await supabase.storage
    .from(COVER_BUCKET)
    .upload(path, file, { cacheControl: '3600', contentType: type, upsert: false })

  if (error) {
    return { ok: false, code: classifyUploadError(error.message), detail: error.message }
  }

  const { data } = supabase.storage.from(COVER_BUCKET).getPublicUrl(path)
  if (!data?.publicUrl) return { ok: false, code: 'failed' }

  return { ok: true, url: data.publicUrl, path }
}

/** Recover the object path from a public URL, so an upload can be undone. */
export function coverPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const marker = `/storage/v1/object/public/${COVER_BUCKET}/`
  const i = url.indexOf(marker)
  if (i === -1) return null
  const path = url.slice(i + marker.length).split('?')[0]
  if (!path) return null
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

/**
 * Best effort: drop a file uploaded earlier in this session that the member
 * then replaced or cleared. Never call this with a cover already saved on a
 * post — a cancelled edit would leave the published post pointing at nothing.
 */
export async function removeCoverImage(
  supabase: SupabaseClient,
  pathOrUrl: string | null | undefined
): Promise<void> {
  if (!pathOrUrl) return
  const path = pathOrUrl.startsWith('http') ? coverPathFromUrl(pathOrUrl) : pathOrUrl
  if (!path) return
  try {
    await supabase.storage.from(COVER_BUCKET).remove([path])
  } catch {
    /* orphaned file is not worth failing the edit over */
  }
}
