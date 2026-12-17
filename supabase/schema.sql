-- ============================================================================
-- SHAIVIKA LABS — COMPLETE SUPABASE POSTGRESQL SCHEMA, RLS & STORAGE POLICIES
-- ============================================================================
-- Run this SQL in your Supabase Dashboard -> SQL Editor to provision all
-- tables, relationships, Row Level Security (RLS) policies, triggers, and
-- storage buckets required by the Shaivika Labs platform.
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT UNIQUE,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'AI Enthusiast',
  category TEXT NOT NULL DEFAULT 'Innovators' CHECK (category IN ('Innovators', 'Developers', 'Researchers', 'Mentors')),
  bio TEXT DEFAULT '',
  skills TEXT[] DEFAULT ARRAY[]::TEXT[],
  projects_count INTEGER NOT NULL DEFAULT 0,
  location TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  notification_email_updates BOOLEAN NOT NULL DEFAULT TRUE,
  notification_community_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. APPLICATIONS (Join Us submissions)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role_interest TEXT NOT NULL CHECK (role_interest IN ('Innovator', 'Developer', 'Researcher', 'Mentor', 'Learner')),
  domain_interest TEXT NOT NULL DEFAULT 'AI & Machine Learning',
  skills TEXT[] DEFAULT ARRAY[]::TEXT[],
  portfolio_url TEXT DEFAULT '',
  motivation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Under Review', 'Accepted', 'Waitlisted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. IDEAS (Innovation Hub submissions)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  submission_type TEXT NOT NULL DEFAULT 'Idea' CHECK (submission_type IN ('Idea', 'Image Prototype', 'Research Paper')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  domain TEXT NOT NULL DEFAULT 'AI & Machine Learning',
  supporting_info TEXT DEFAULT '',
  terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'In Review' CHECK (status IN ('Draft', 'In Review', 'Approved', 'Prototype Stage', 'Archived')),
  reach_count INTEGER NOT NULL DEFAULT 0,
  collaborators_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. IDEA FILES (Supabase Storage references for uploaded prototypes/papers)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.idea_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. COMMUNITY CONNECTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.community_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'connected', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT no_self_connection CHECK (requester_id <> recipient_id),
  CONSTRAINT unique_connection_pair UNIQUE (requester_id, recipient_id)
);

-- ----------------------------------------------------------------------------
-- 6. CONTACT MESSAGES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'system' CHECK (type IN ('idea', 'community', 'application', 'event', 'system')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  related_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. EVENTS & REGISTRATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Workshop',
  domain TEXT NOT NULL DEFAULT 'AI & Machine Learning',
  event_date TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL DEFAULT 'Virtual / Online',
  speaker_name TEXT DEFAULT '',
  registration_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_event_registration UNIQUE (event_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 9. LEARNING RESOURCES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  domain TEXT NOT NULL DEFAULT 'AI & Machine Learning',
  level TEXT NOT NULL DEFAULT 'Beginner' CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  resource_type TEXT NOT NULL DEFAULT 'Path' CHECK (resource_type IN ('Path', 'Guide', 'Video', 'Paper', 'Toolkit')),
  duration_label TEXT DEFAULT '',
  resource_url TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_category ON public.profiles(category);
CREATE INDEX IF NOT EXISTS idx_ideas_user_id ON public.ideas(user_id);
CREATE INDEX IF NOT EXISTS idx_ideas_created_at ON public.ideas(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_idea_files_idea_id ON public.idea_files(idea_id);
CREATE INDEX IF NOT EXISTS idx_connections_requester ON public.community_connections(requester_id);
CREATE INDEX IF NOT EXISTS idx_connections_recipient ON public.community_connections(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON public.applications(user_id);
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(event_date ASC);

-- ============================================================================
-- TRIGGERS (updated_at & auto profile creation on auth signup)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_ideas_updated_at ON public.ideas;
CREATE TRIGGER trg_ideas_updated_at BEFORE UPDATE ON public.ideas
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.applications;
CREATE TRIGGER trg_applications_updated_at BEFORE UPDATE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_connections_updated_at ON public.community_connections;
CREATE TRIGGER trg_connections_updated_at BEFORE UPDATE ON public.community_connections
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(NULLIF(public.profiles.full_name, ''), EXCLUDED.full_name);

  INSERT INTO public.notifications (user_id, title, message, type)
  VALUES (
    NEW.id,
    'Welcome to Shaivika Labs',
    'Your account is active. Explore Innovation Hub to submit your first idea or connect with peers in Community.',
    'system'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.idea_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_resources ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone"
ON public.profiles FOR SELECT
USING (is_public = TRUE OR auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- APPLICATIONS
DROP POLICY IF EXISTS "Users can view their own applications" ON public.applications;
CREATE POLICY "Users can view their own applications"
ON public.applications FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can submit a Join Us application" ON public.applications;
CREATE POLICY "Anyone can submit a Join Us application"
ON public.applications FOR INSERT
WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

-- IDEAS (strictly user-scoped for private dashboard access)
DROP POLICY IF EXISTS "Users can view their own ideas" ON public.ideas;
CREATE POLICY "Users can view their own ideas"
ON public.ideas FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own ideas" ON public.ideas;
CREATE POLICY "Users can create their own ideas"
ON public.ideas FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own ideas" ON public.ideas;
CREATE POLICY "Users can update their own ideas"
ON public.ideas FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own ideas" ON public.ideas;
CREATE POLICY "Users can delete their own ideas"
ON public.ideas FOR DELETE
USING (auth.uid() = user_id);

-- IDEA FILES
DROP POLICY IF EXISTS "Users can view files for their own ideas" ON public.idea_files;
CREATE POLICY "Users can view files for their own ideas"
ON public.idea_files FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can attach files to their own ideas" ON public.idea_files;
CREATE POLICY "Users can attach files to their own ideas"
ON public.idea_files FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own idea files" ON public.idea_files;
CREATE POLICY "Users can delete their own idea files"
ON public.idea_files FOR DELETE
USING (auth.uid() = user_id);

-- COMMUNITY CONNECTIONS
DROP POLICY IF EXISTS "Users can view their own connections" ON public.community_connections;
CREATE POLICY "Users can view their own connections"
ON public.community_connections FOR SELECT
USING (auth.uid() = requester_id OR auth.uid() = recipient_id);

DROP POLICY IF EXISTS "Authenticated users can send connection requests" ON public.community_connections;
CREATE POLICY "Authenticated users can send connection requests"
ON public.community_connections FOR INSERT
WITH CHECK (auth.uid() = requester_id);

DROP POLICY IF EXISTS "Participants can update connection status" ON public.community_connections;
CREATE POLICY "Participants can update connection status"
ON public.community_connections FOR UPDATE
USING (auth.uid() = requester_id OR auth.uid() = recipient_id);

-- CONTACT MESSAGES
DROP POLICY IF EXISTS "Anyone can submit a contact message" ON public.contact_messages;
CREATE POLICY "Anyone can submit a contact message"
ON public.contact_messages FOR INSERT
WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can view their own contact messages" ON public.contact_messages;
CREATE POLICY "Authenticated users can view their own contact messages"
ON public.contact_messages FOR SELECT
USING (auth.uid() = user_id);

-- NOTIFICATIONS
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;
CREATE POLICY "Users can update their own notifications"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- EVENTS & REGISTRATIONS
DROP POLICY IF EXISTS "Published events are viewable by everyone" ON public.events;
CREATE POLICY "Published events are viewable by everyone"
ON public.events FOR SELECT
USING (TRUE);

DROP POLICY IF EXISTS "Users can view their own event registrations" ON public.event_registrations;
CREATE POLICY "Users can view their own event registrations"
ON public.event_registrations FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can register for events" ON public.event_registrations;
CREATE POLICY "Users can register for events"
ON public.event_registrations FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can cancel their event registrations" ON public.event_registrations;
CREATE POLICY "Users can cancel their event registrations"
ON public.event_registrations FOR DELETE
USING (auth.uid() = user_id);

-- LEARNING RESOURCES
DROP POLICY IF EXISTS "Published learning resources are viewable by everyone" ON public.learning_resources;
CREATE POLICY "Published learning resources are viewable by everyone"
ON public.learning_resources FOR SELECT
USING (is_published = TRUE);

-- ============================================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('idea-attachments', 'idea-attachments', FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for idea-attachments (private per user folder: <user_id>/...)
DROP POLICY IF EXISTS "Users can upload their own idea files" ON storage.objects;
CREATE POLICY "Users can upload their own idea files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'idea-attachments'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can read their own idea files" ON storage.objects;
CREATE POLICY "Users can read their own idea files"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'idea-attachments'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can delete their own idea files" ON storage.objects;
CREATE POLICY "Users can delete their own idea files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'idea-attachments'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for avatars (publicly readable, user-owned upload)
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
