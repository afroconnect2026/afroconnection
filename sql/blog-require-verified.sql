-- ============================================
-- BLOG: only verified members may publish
-- Run AFTER blog-user-posts.sql
--
-- The create and edit pages already refuse to open for an unverified
-- member, but that gate lives in the browser and can be bypassed by
-- calling the RPC directly. These are the checks that actually hold.
--
-- Signatures are unchanged, so CREATE OR REPLACE is enough and no
-- DROP FUNCTION is needed. Safe to re-run.
-- ============================================

-- 1. Creating a post requires a verified account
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

  -- company_name is a column of company_profiles, not profiles. Selecting it
  -- from profiles raised 42703 and made every member post fail.
  SELECT p.full_name, p.avatar_url, p.user_type, cp.company_name,
         COALESCE(p.is_verified, false)
    INTO v_author, v_avatar, v_user_type, v_company, v_verified
    FROM profiles p
    LEFT JOIN company_profiles cp ON cp.user_id = p.id
    WHERE p.id = v_user_id;

  IF v_author IS NULL OR v_author = '' THEN
    RAISE EXCEPTION 'Please complete your profile before posting. A full name is required.';
  END IF;

  IF NOT v_verified THEN
    RAISE EXCEPTION 'Only verified members can publish on the blog. Please request verification first.';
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


-- 2. Editing a post requires a verified account, and refreshes the
--    identity snapshot so a renamed or re-verified author stays accurate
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

  -- company_name is a column of company_profiles, not profiles. Selecting it
  -- from profiles raised 42703 and made every member post fail.
  SELECT p.full_name, p.avatar_url, p.user_type, cp.company_name,
         COALESCE(p.is_verified, false)
    INTO v_author, v_avatar, v_user_type, v_company, v_verified
    FROM profiles p
    LEFT JOIN company_profiles cp ON cp.user_id = p.id
    WHERE p.id = v_user_id;

  IF NOT v_verified THEN
    RAISE EXCEPTION 'Only verified members can publish on the blog. Please request verification first.';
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
    author_name = v_author,
    author_avatar_url = v_avatar,
    author_user_type = v_user_type,
    author_company = v_company,
    author_is_verified = v_verified,
    status = 'pending_review',
    moderation_note = NULL,
    updated_at = NOW()
  WHERE id = p_post_id AND user_id = v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
