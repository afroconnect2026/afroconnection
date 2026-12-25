-- ============================================
-- BLOG: USER-SUBMITTED POSTS + MODERATION
-- Run AFTER create-blog-posts.sql
-- ============================================

-- 1. Add user_id column (nullable — admin posts have created_by, user posts have user_id)
ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2. Add pending_review status
ALTER TABLE blog_posts DROP CONSTRAINT IF EXISTS blog_posts_status_check;
ALTER TABLE blog_posts
  ADD CONSTRAINT blog_posts_status_check
  CHECK (status IN ('draft', 'pending_review', 'published', 'archived', 'rejected'));

-- 3. Add moderation fields
ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS moderation_note TEXT,
  ADD COLUMN IF NOT EXISTS moderated_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS moderated_at TIMESTAMPTZ;

-- 4. Add author profile fields (denormalized for display)
ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS author_avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS author_user_type TEXT,
  ADD COLUMN IF NOT EXISTS author_company TEXT,
  ADD COLUMN IF NOT EXISTS author_is_verified BOOLEAN DEFAULT false;

-- 5. Index on user_id
CREATE INDEX IF NOT EXISTS idx_blog_posts_user_id ON blog_posts(user_id);

-- 6. RLS: users can read their own posts (any status)
DROP POLICY IF EXISTS "Users can read own blog posts" ON blog_posts;
CREATE POLICY "Users can read own blog posts"
  ON blog_posts FOR SELECT
  USING (user_id = auth.uid());

-- 7. RLS: users can insert their own posts
DROP POLICY IF EXISTS "Users can create blog posts" ON blog_posts;
CREATE POLICY "Users can create blog posts"
  ON blog_posts FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- 8. RLS: users can update their own non-published posts
DROP POLICY IF EXISTS "Users can update own draft posts" ON blog_posts;
CREATE POLICY "Users can update own draft posts"
  ON blog_posts FOR UPDATE
  USING (user_id = auth.uid() AND status IN ('draft', 'rejected'))
  WITH CHECK (user_id = auth.uid() AND status IN ('draft', 'pending_review'));

-- 9. RLS: users can delete their own draft/rejected posts
DROP POLICY IF EXISTS "Users can delete own draft posts" ON blog_posts;
CREATE POLICY "Users can delete own draft posts"
  ON blog_posts FOR DELETE
  USING (user_id = auth.uid() AND status IN ('draft', 'rejected'));

-- ============================================
-- USER RPC FUNCTIONS
-- ============================================

-- 10. Function: user creates a blog post (goes to pending_review)
--     Stores author profile snapshot so posts always show correct identity
CREATE OR REPLACE FUNCTION user_create_blog_post(
  p_title TEXT,
  p_category TEXT,
  p_excerpt TEXT,
  p_content TEXT DEFAULT '',
  p_cover_image_url TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
  v_post_id UUID;
  v_slug TEXT;
  v_author TEXT;
  v_avatar TEXT;
  v_user_type TEXT;
  v_company TEXT;
  v_verified BOOLEAN;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Get full author profile for identity display
  -- company_name belongs to company_profiles, not profiles.
  SELECT p.full_name, p.avatar_url, p.user_type, cp.company_name,
         COALESCE(p.is_verified, false)
    INTO v_author, v_avatar, v_user_type, v_company, v_verified
    FROM profiles p
    LEFT JOIN company_profiles cp ON cp.user_id = p.id
    WHERE p.id = v_user_id;

  IF v_author IS NULL OR v_author = '' THEN
    RAISE EXCEPTION 'Please complete your profile before posting. A full name is required.';
  END IF;

  v_slug := generate_blog_slug(p_title);

  INSERT INTO blog_posts (
    title, slug, category, excerpt, content,
    author_name, author_avatar_url, author_user_type, author_company, author_is_verified,
    cover_image_url, read_time, featured, status, user_id
  ) VALUES (
    p_title, v_slug, p_category, p_excerpt, p_content,
    v_author, v_avatar, v_user_type, v_company, v_verified,
    p_cover_image_url, '5 min read', false, 'pending_review', v_user_id
  )
  RETURNING id INTO v_post_id;

  RETURN v_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 11. Function: user updates their own draft/rejected post
CREATE OR REPLACE FUNCTION user_update_blog_post(
  p_post_id UUID,
  p_title TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_excerpt TEXT DEFAULT NULL,
  p_content TEXT DEFAULT NULL,
  p_cover_image_url TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID;
  v_status TEXT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT status INTO v_status FROM blog_posts WHERE id = p_post_id AND user_id = v_user_id;
  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Post not found or not yours';
  END IF;
  IF v_status NOT IN ('draft', 'rejected') THEN
    RAISE EXCEPTION 'Can only edit draft or rejected posts';
  END IF;

  UPDATE blog_posts SET
    title = COALESCE(p_title, title),
    slug = CASE WHEN p_title IS NOT NULL THEN generate_blog_slug(p_title) ELSE slug END,
    category = COALESCE(p_category, category),
    excerpt = COALESCE(p_excerpt, excerpt),
    content = COALESCE(p_content, content),
    cover_image_url = COALESCE(p_cover_image_url, cover_image_url),
    status = 'pending_review',
    moderation_note = NULL,
    updated_at = NOW()
  WHERE id = p_post_id AND user_id = v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 12. Function: user deletes their own draft/rejected post
CREATE OR REPLACE FUNCTION user_delete_blog_post(p_post_id UUID)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID;
  v_status TEXT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT status INTO v_status FROM blog_posts WHERE id = p_post_id AND user_id = v_user_id;
  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Post not found or not yours';
  END IF;
  IF v_status NOT IN ('draft', 'rejected') THEN
    RAISE EXCEPTION 'Can only delete draft or rejected posts';
  END IF;

  DELETE FROM blog_posts WHERE id = p_post_id AND user_id = v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 13. Function: user lists their own posts
CREATE OR REPLACE FUNCTION user_list_blog_posts()
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  category TEXT,
  excerpt TEXT,
  cover_image_url TEXT,
  read_time TEXT,
  featured BOOLEAN,
  status TEXT,
  moderation_note TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT bp.id, bp.title, bp.slug, bp.category, bp.excerpt, bp.cover_image_url,
         bp.read_time, bp.featured, bp.status, bp.moderation_note, bp.published_at, bp.created_at
  FROM blog_posts bp
  WHERE bp.user_id = auth.uid()
  ORDER BY bp.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- ADMIN MODERATION FUNCTION
-- ============================================

-- 14. Function: admin moderates a post (approve/reject)
CREATE OR REPLACE FUNCTION admin_moderate_blog_post(
  p_post_id UUID,
  p_action TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_admin_id UUID;
  v_new_status TEXT;
BEGIN
  SELECT id INTO v_admin_id FROM admin_users
  WHERE id = auth.uid() AND is_active = true
  AND role IN ('super_admin', 'moderator');

  IF v_admin_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  IF p_action = 'approve' THEN
    v_new_status := 'published';
  ELSIF p_action = 'reject' THEN
    v_new_status := 'rejected';
  ELSE
    RAISE EXCEPTION 'Invalid action. Use approve or reject';
  END IF;

  UPDATE blog_posts SET
    status = v_new_status,
    moderation_note = p_note,
    moderated_by = v_admin_id,
    moderated_at = NOW(),
    published_at = CASE WHEN v_new_status = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
    updated_at = NOW()
  WHERE id = p_post_id;

  INSERT INTO admin_activity_log (admin_id, action, target_type, target_id, details)
  VALUES (v_admin_id, 'moderate_blog_post', 'blog_post', p_post_id,
    jsonb_build_object('action', p_action, 'note', COALESCE(p_note, '')));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
