-- ============================================
-- BLOG: expose author identity + moderation data to the admin list
-- Run AFTER blog-user-posts.sql
--
-- admin_list_blog_posts() gains user_id, moderation_note and the author
-- profile snapshot so the admin portal can tell an official AfroConnect
-- Team post from a member submission, and show prior rejection reasons.
--
-- Postgres cannot change a function's return type in place, so the old
-- definition is dropped first (otherwise: ERROR 42P13).
-- ============================================

DROP FUNCTION IF EXISTS admin_list_blog_posts();

CREATE OR REPLACE FUNCTION admin_list_blog_posts()
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  category TEXT,
  excerpt TEXT,
  author_name TEXT,
  author_avatar_url TEXT,
  author_user_type TEXT,
  author_company TEXT,
  author_is_verified BOOLEAN,
  user_id UUID,
  moderation_note TEXT,
  moderated_at TIMESTAMPTZ,
  cover_image_url TEXT,
  read_time TEXT,
  featured BOOLEAN,
  status TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
) AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM admin_users
    WHERE admin_users.id = auth.uid() AND is_active = true
    AND role IN ('super_admin', 'moderator')
  ) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN QUERY
  SELECT bp.id, bp.title, bp.slug, bp.category, bp.excerpt,
         bp.author_name, bp.author_avatar_url, bp.author_user_type,
         bp.author_company, COALESCE(bp.author_is_verified, false),
         bp.user_id, bp.moderation_note, bp.moderated_at,
         bp.cover_image_url, bp.read_time, bp.featured, bp.status,
         bp.published_at, bp.created_at, bp.updated_at
  FROM blog_posts bp
  ORDER BY bp.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
