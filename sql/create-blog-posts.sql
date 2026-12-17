-- ============================================
-- AFROCONNECT BLOG POSTS TABLE
-- Admin-managed blog/stories system
-- ============================================

-- 1. BLOG POSTS TABLE
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('successStories', 'insights', 'tips', 'news')),
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  author_name TEXT NOT NULL DEFAULT 'AfroConnect Team',
  cover_image_url TEXT,
  read_time TEXT NOT NULL DEFAULT '5 min read',
  featured BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts(status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts(category);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_featured ON blog_posts(featured) WHERE featured = true;

-- 2. RLS POLICIES
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Public can read published posts
CREATE POLICY "Anyone can read published blog posts"
  ON blog_posts FOR SELECT
  USING (status = 'published');

-- Admin can do everything (via RPC functions below)
CREATE POLICY "Admins can manage blog posts"
  ON blog_posts FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
      AND admin_users.role IN ('super_admin', 'moderator')
    )
  );

-- 3. HELPER: generate slug from title
CREATE OR REPLACE FUNCTION generate_blog_slug(title TEXT)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INT := 0;
BEGIN
  base_slug := lower(regexp_replace(trim(title), '[^a-zA-Z0-9]+', '-', 'g'));
  base_slug := trim(both '-' from base_slug);
  final_slug := base_slug;
  WHILE EXISTS (SELECT 1 FROM blog_posts WHERE slug = final_slug) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;
  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- 4. ADMIN RPC: Create blog post
CREATE OR REPLACE FUNCTION admin_create_blog_post(
  p_title TEXT,
  p_category TEXT,
  p_excerpt TEXT,
  p_content TEXT DEFAULT '',
  p_author_name TEXT DEFAULT 'AfroConnect Team',
  p_cover_image_url TEXT DEFAULT NULL,
  p_read_time TEXT DEFAULT '5 min read',
  p_featured BOOLEAN DEFAULT false,
  p_status TEXT DEFAULT 'draft'
)
RETURNS UUID AS $$
DECLARE
  v_admin_id UUID;
  v_post_id UUID;
  v_slug TEXT;
BEGIN
  SELECT id INTO v_admin_id FROM admin_users
  WHERE id = auth.uid() AND is_active = true
  AND role IN ('super_admin', 'moderator');

  IF v_admin_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  v_slug := generate_blog_slug(p_title);

  INSERT INTO blog_posts (title, slug, category, excerpt, content, author_name, cover_image_url, read_time, featured, status, published_at, created_by)
  VALUES (
    p_title, v_slug, p_category, p_excerpt, p_content, p_author_name,
    p_cover_image_url, p_read_time, p_featured, p_status,
    CASE WHEN p_status = 'published' THEN NOW() ELSE NULL END,
    v_admin_id
  )
  RETURNING id INTO v_post_id;

  INSERT INTO admin_activity_log (admin_id, action, target_type, target_id, details)
  VALUES (v_admin_id, 'create_blog_post', 'blog_post', v_post_id, jsonb_build_object('title', p_title, 'status', p_status));

  RETURN v_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. ADMIN RPC: Update blog post
CREATE OR REPLACE FUNCTION admin_update_blog_post(
  p_post_id UUID,
  p_title TEXT DEFAULT NULL,
  p_category TEXT DEFAULT NULL,
  p_excerpt TEXT DEFAULT NULL,
  p_content TEXT DEFAULT NULL,
  p_author_name TEXT DEFAULT NULL,
  p_cover_image_url TEXT DEFAULT NULL,
  p_read_time TEXT DEFAULT NULL,
  p_featured BOOLEAN DEFAULT NULL,
  p_status TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_admin_id UUID;
  v_old_status TEXT;
BEGIN
  SELECT id INTO v_admin_id FROM admin_users
  WHERE id = auth.uid() AND is_active = true
  AND role IN ('super_admin', 'moderator');

  IF v_admin_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT status INTO v_old_status FROM blog_posts WHERE id = p_post_id;

  UPDATE blog_posts SET
    title = COALESCE(p_title, title),
    slug = CASE WHEN p_title IS NOT NULL THEN generate_blog_slug(p_title) ELSE slug END,
    category = COALESCE(p_category, category),
    excerpt = COALESCE(p_excerpt, excerpt),
    content = COALESCE(p_content, content),
    author_name = COALESCE(p_author_name, author_name),
    cover_image_url = COALESCE(p_cover_image_url, cover_image_url),
    read_time = COALESCE(p_read_time, read_time),
    featured = COALESCE(p_featured, featured),
    status = COALESCE(p_status, status),
    published_at = CASE
      WHEN COALESCE(p_status, status) = 'published' AND v_old_status != 'published'
      THEN NOW()
      ELSE published_at
    END,
    updated_at = NOW()
  WHERE id = p_post_id;

  INSERT INTO admin_activity_log (admin_id, action, target_type, target_id, details)
  VALUES (v_admin_id, 'update_blog_post', 'blog_post', p_post_id, jsonb_build_object('status', COALESCE(p_status, v_old_status)));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. ADMIN RPC: Delete blog post
CREATE OR REPLACE FUNCTION admin_delete_blog_post(p_post_id UUID)
RETURNS VOID AS $$
DECLARE
  v_admin_id UUID;
  v_title TEXT;
BEGIN
  SELECT id INTO v_admin_id FROM admin_users
  WHERE id = auth.uid() AND is_active = true
  AND role IN ('super_admin', 'moderator');

  IF v_admin_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT title INTO v_title FROM blog_posts WHERE id = p_post_id;

  DELETE FROM blog_posts WHERE id = p_post_id;

  INSERT INTO admin_activity_log (admin_id, action, target_type, target_id, details)
  VALUES (v_admin_id, 'delete_blog_post', 'blog_post', p_post_id, jsonb_build_object('title', v_title));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. ADMIN RPC: List blog posts (all statuses)
CREATE OR REPLACE FUNCTION admin_list_blog_posts()
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  category TEXT,
  excerpt TEXT,
  author_name TEXT,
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
  SELECT bp.id, bp.title, bp.slug, bp.category, bp.excerpt, bp.author_name,
         bp.read_time, bp.featured, bp.status, bp.published_at, bp.created_at, bp.updated_at
  FROM blog_posts bp
  ORDER BY bp.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. ADMIN RPC: Get single blog post (with content)
CREATE OR REPLACE FUNCTION admin_get_blog_post(p_post_id UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  slug TEXT,
  category TEXT,
  excerpt TEXT,
  content TEXT,
  author_name TEXT,
  cover_image_url TEXT,
  read_time TEXT,
  featured BOOLEAN,
  status TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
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
  SELECT bp.id, bp.title, bp.slug, bp.category, bp.excerpt, bp.content,
         bp.author_name, bp.cover_image_url, bp.read_time, bp.featured,
         bp.status, bp.published_at, bp.created_at
  FROM blog_posts bp
  WHERE bp.id = p_post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Seed with sample posts
INSERT INTO blog_posts (title, slug, category, excerpt, content, author_name, read_time, featured, status, published_at)
VALUES
  ('How a Lagos Startup Found Its Series A Lead Through AfroConnect',
   'lagos-startup-series-a-afroconnect',
   'successStories',
   'After months of cold outreach with no results, one founder found the right investor match within two weeks of joining the platform.',
   '<p>When Adaeze Okafor launched her fintech startup in Lagos, she knew the product was strong. What she didn''t have was access to the right investors. "I spent six months sending cold emails to VCs," she recalls. "Most never replied."</p><p>Two weeks after joining AfroConnect, she was introduced to a growth-stage fund that was actively looking for fintech deals in West Africa. Within three months, the term sheet was signed.</p><p>"The difference was that AfroConnect matched us based on actual fit — my sector, my stage, my geography. It wasn''t random."</p>',
   'AfroConnect Team', '5 min read', true, 'published', NOW() - INTERVAL '7 days'),
  ('The Rise of Fintech in East Africa: What Investors Need to Know',
   'fintech-east-africa-investors',
   'insights',
   'East Africa is becoming a hotbed for fintech innovation. Here are the trends, opportunities, and what smart investors are watching.',
   '<p>East Africa''s fintech scene is booming. With mobile money penetration exceeding 60% in Kenya and growing rapidly in Rwanda, Uganda, and Tanzania, the region presents unique opportunities for investors.</p><p>Key trends include: embedded finance in agriculture, cross-border payment solutions leveraging mobile money rails, and digital lending platforms serving the unbanked population.</p>',
   'AfroConnect Team', '8 min read', false, 'published', NOW() - INTERVAL '12 days'),
  ('5 Ways to Optimize Your AfroConnect Profile for Better Matches',
   'optimize-afroconnect-profile',
   'tips',
   'Your profile is your first impression. Here are actionable tips to make sure the right people find you.',
   '<p>Your AfroConnect profile is the first thing potential partners, investors, and collaborators see. Here are five ways to make it work harder for you:</p><p><strong>1. Complete every field.</strong> Profiles with all fields filled get 3x more views.</p><p><strong>2. Be specific about your stage.</strong> Saying "early-stage" is too vague. Specify "pre-seed, building MVP" or "seed, 500 users, $10K MRR."</p><p><strong>3. State what you are looking for.</strong> "Open to opportunities" tells no one anything. "Looking for a Series A lead investor in healthtech" tells everyone exactly what you need.</p><p><strong>4. Add your LinkedIn.</strong> Verified profiles rank higher in search results.</p><p><strong>5. Update regularly.</strong> Stale profiles drop in recommendations.</p>',
   'AfroConnect Team', '4 min read', false, 'published', NOW() - INTERVAL '19 days'),
  ('From Kigali to London: A Cross-Border Partnership Story',
   'kigali-london-cross-border-partnership',
   'successStories',
   'Two members connected on AfroConnect and built a distribution partnership that now operates in three countries.',
   '<p>Jean-Baptiste Niyonzima runs a specialty coffee export company in Kigali. Sarah Chen manages sourcing for a London-based specialty food distributor. They would never have met through traditional channels.</p><p>On AfroConnect, the matching engine connected them based on complementary needs: Jean-Baptiste was looking for European distribution partners; Sarah was looking for direct-trade African coffee suppliers.</p><p>Today, their partnership spans Rwanda, the UK, and the Netherlands. "AfroConnect removed the middlemen," says Jean-Baptiste. "We went from introduction to first shipment in six weeks."</p>',
   'AfroConnect Team', '6 min read', false, 'published', NOW() - INTERVAL '27 days'),
  ('AfroConnect Launches Bilingual Support: English and French',
   'afroconnect-bilingual-english-french',
   'news',
   'Our platform now supports both English and French, making it accessible to francophone Africa and beyond.',
   '<p>We are excited to announce that AfroConnect now fully supports both English and French across the entire platform.</p><p>This update makes AfroConnect accessible to francophone Africa — including key markets like DRC, Cameroon, Senegal, Côte d''Ivoire, and our home base of Rwanda — as well as French-speaking investors and professionals in Europe and Canada.</p><p>Users can switch languages at any time from their profile settings or the language toggle in the navigation bar.</p>',
   'AfroConnect Team', '3 min read', false, 'published', NOW() - INTERVAL '30 days'),
  ('Understanding Investment Stages: A Guide for African Founders',
   'understanding-investment-stages-african-founders',
   'insights',
   'From pre-seed to Series B — learn what investors look for at each stage and how to position your startup.',
   '<p>One of the most common mistakes African founders make is approaching investors at the wrong stage. Understanding where your startup sits in the funding lifecycle is crucial to raising capital efficiently.</p><p>This guide breaks down each stage — from pre-seed through Series B and beyond — with specific examples from the African startup ecosystem.</p>',
   'AfroConnect Team', '7 min read', false, 'published', NOW() - INTERVAL '37 days')
ON CONFLICT (slug) DO NOTHING;
