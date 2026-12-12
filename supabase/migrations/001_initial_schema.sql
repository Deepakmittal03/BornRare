-- BornRare PostgreSQL Schema & Row Level Security Migration
-- Run in Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Datasets metadata table
CREATE TABLE IF NOT EXISTS public.datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  dataset_name TEXT NOT NULL,
  source_organization TEXT NOT NULL,
  source_url TEXT NOT NULL,
  country_code VARCHAR(2),
  geographic_scope TEXT NOT NULL,
  coverage_start DATE NOT NULL,
  coverage_end DATE NOT NULL,
  total_births BIGINT NOT NULL CHECK (total_births > 0),
  granularity TEXT NOT NULL CHECK (granularity IN ('daily', 'calendar_day', 'monthly')),
  dataset_version TEXT NOT NULL,
  methodology TEXT NOT NULL,
  license TEXT NOT NULL,
  limitations TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_default_reference BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_datasets_country_active ON public.datasets (country_code, is_active);

-- 2. Aggregated calendar-day birthday statistics per dataset
CREATE TABLE IF NOT EXISTS public.birthday_statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES public.datasets(id) ON DELETE CASCADE,
  birth_month SMALLINT NOT NULL CHECK (birth_month BETWEEN 1 AND 12),
  birth_day SMALLINT NOT NULL CHECK (birth_day BETWEEN 1 AND 31),
  birth_count BIGINT NOT NULL CHECK (birth_count >= 0),
  calendar_exposure INTEGER NOT NULL CHECK (calendar_exposure > 0),
  normalized_frequency DECIMAL(12, 8) NOT NULL,
  raw_frequency DECIMAL(12, 8) NOT NULL,
  rarity_rank INTEGER NOT NULL CHECK (rarity_rank > 0),
  rarity_percentile DECIMAL(7, 4) NOT NULL,
  rarity_score SMALLINT NOT NULL CHECK (rarity_score BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (dataset_id, birth_month, birth_day)
);

CREATE INDEX IF NOT EXISTS idx_birthday_stats_dataset_rank ON public.birthday_statistics (dataset_id, rarity_rank);

-- 3. Historical daily birth statistics (exact year-month-day records)
CREATE TABLE IF NOT EXISTS public.daily_birth_statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES public.datasets(id) ON DELETE CASCADE,
  birth_date DATE NOT NULL,
  birth_count INTEGER NOT NULL CHECK (birth_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (dataset_id, birth_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_birth_stats_date ON public.daily_birth_statistics (dataset_id, birth_date);

-- 4. Consenting user submissions (only stored when storage_consent = true)
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name VARCHAR(50) NOT NULL,
  date_of_birth DATE NOT NULL,
  country_code VARCHAR(2) NOT NULL,
  country_name VARCHAR(100) NOT NULL,
  age_at_submission INTEGER NOT NULL CHECK (age_at_submission >= 0 AND age_at_submission <= 130),
  birth_weekday VARCHAR(15) NOT NULL,
  generation VARCHAR(30) NOT NULL,
  rarity_score SMALLINT CHECK (rarity_score BETWEEN 0 AND 100),
  rarity_percentile DECIMAL(7, 4),
  birthday_frequency DECIMAL(12, 8),
  rarity_badge VARCHAR(30),
  dataset_id UUID REFERENCES public.datasets(id) ON DELETE SET NULL,
  dataset_scope TEXT,
  selected_theme VARCHAR(50) NOT NULL DEFAULT 'cosmic-purple',
  referral_source VARCHAR(100),
  storage_consent BOOLEAN NOT NULL CHECK (storage_consent = TRUE),
  consent_version VARCHAR(20) NOT NULL DEFAULT 'v1.0',
  consent_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  share_action_count INTEGER NOT NULL DEFAULT 0,
  deletion_token_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON public.submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_country ON public.submissions (country_code);
CREATE INDEX IF NOT EXISTS idx_submissions_deletion_hash ON public.submissions (deletion_token_hash);

-- 5. Public share cards (approved public payloads only; never raw DOB unless user explicitly chose)
CREATE TABLE IF NOT EXISTS public.public_share_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_token VARCHAR(64) UNIQUE NOT NULL,
  submission_id UUID REFERENCES public.submissions(id) ON DELETE CASCADE,
  approved_public_payload JSONB NOT NULL,
  theme VARCHAR(50) NOT NULL DEFAULT 'cosmic-purple',
  image_url TEXT,
  deletion_token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_public_share_cards_token ON public.public_share_cards (share_token);

-- 6. Anonymous analytics events (no names or full DOB)
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anonymous_session_id VARCHAR(64) NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  country_code VARCHAR(2),
  platform VARCHAR(40),
  event_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_type_created ON public.analytics_events (event_type, created_at DESC);

-- 7. Google Sheets sync jobs
CREATE TABLE IF NOT EXISTS public.sheet_sync_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  operation VARCHAR(20) NOT NULL CHECK (operation IN ('append', 'update_share', 'delete')),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'synced', 'failed')),
  attempt_count INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  next_retry_at TIMESTAMPTZ,
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sheet_sync_jobs_status ON public.sheet_sync_jobs (status, next_retry_at);

-- 8. Community leaderboard entries (opt-in only, no DOB published)
CREATE TABLE IF NOT EXISTS public.leaderboard_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES public.submissions(id) ON DELETE CASCADE,
  public_display_name VARCHAR(50) NOT NULL,
  public_country VARCHAR(100),
  country_code VARCHAR(2),
  birth_month SMALLINT NOT NULL CHECK (birth_month BETWEEN 1 AND 12),
  birth_day SMALLINT NOT NULL CHECK (birth_day BETWEEN 1 AND 31),
  rarity_score SMALLINT NOT NULL CHECK (rarity_score BETWEEN 0 AND 100),
  rarity_badge VARCHAR(30) NOT NULL,
  moderation_status VARCHAR(20) NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('approved', 'flagged', 'hidden')),
  report_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON public.leaderboard_entries (moderation_status, rarity_score DESC);

-- 9. User feedback
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category VARCHAR(40) NOT NULL CHECK (category IN ('incorrect_statistics', 'feature_request', 'bug_report', 'general', 'leaderboard_report')),
  message TEXT NOT NULL,
  optional_email VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Admin profiles (linked to auth.users; no public registration)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'analyst')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Admin audit logs
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(60) NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Platform settings (retention, leaderboard moderation mode)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row Level Security (RLS)
ALTER TABLE public.datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.birthday_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_birth_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_share_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sheet_sync_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Public read policies for non-personal reference datasets and approved public share/leaderboard content
CREATE POLICY "Public read active datasets" ON public.datasets
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Public read birthday statistics" ON public.birthday_statistics
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read daily birth statistics" ON public.daily_birth_statistics
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read active share cards" ON public.public_share_cards
  FOR SELECT USING (revoked_at IS NULL AND expires_at > NOW());

CREATE POLICY "Public read approved leaderboard entries" ON public.leaderboard_entries
  FOR SELECT USING (moderation_status = 'approved');

-- Helper function for admin verification
CREATE OR REPLACE FUNCTION public.is_bornrare_admin()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE auth_user_id = auth.uid()
  );
$$;

-- Admin policies (server-side service role bypasses RLS, and authenticated admins also have verified access)
CREATE POLICY "Admins manage submissions" ON public.submissions
  FOR ALL USING (public.is_bornrare_admin());

CREATE POLICY "Admins manage sheet_sync_jobs" ON public.sheet_sync_jobs
  FOR ALL USING (public.is_bornrare_admin());

CREATE POLICY "Admins manage feedback" ON public.feedback
  FOR ALL USING (public.is_bornrare_admin());

CREATE POLICY "Admins read audit logs" ON public.admin_audit_logs
  FOR SELECT USING (public.is_bornrare_admin());

CREATE POLICY "Admins read own profile" ON public.admin_profiles
  FOR SELECT USING (auth_user_id = auth.uid());

CREATE POLICY "Admins manage platform settings" ON public.platform_settings
  FOR ALL USING (public.is_bornrare_admin());

-- Seed built-in reference dataset metadata so submissions.dataset_id FK resolves cleanly
INSERT INTO public.datasets (
  id, slug, dataset_name, source_organization, source_url, country_code,
  geographic_scope, coverage_start, coverage_end, total_births, granularity,
  dataset_version, methodology, license, limitations, is_active, is_default_reference
) VALUES
(
  '11111111-1111-4111-8111-111111111101',
  'us-cdc-ssa-1994-2014',
  'United States Daily Births (CDC/NCHS + SSA, 1994–2014)',
  'US Centers for Disease Control (NCHS) & Social Security Administration (compiled via FiveThirtyEight)',
  'https://github.com/fivethirtyeight/data/tree/master/births',
  'US',
  'United States Reference Population (1994–2014)',
  '1994-01-01',
  '2014-12-31',
  85712738,
  'daily',
  '2016.1-combined',
  'Combines non-overlapping daily live-birth records from CDC/NCHS (1994–1999) and US Social Security Administration (2000–2014). Calendar frequencies are exposure-normalized by dividing each calendar day''s total births by the number of times that calendar date occurred in the 21-year span.',
  'CC BY 4.0 (FiveThirtyEight compilation of US Government public data)',
  'Covers United States births between 1994 and 2014 only; does not represent global human birth seasonality or countries with different holiday/delivery practices.',
  TRUE,
  TRUE
),
(
  '11111111-1111-4111-8111-111111111102',
  'us-ssa-2000-2014',
  'United States Daily Births (SSA, 2000–2014)',
  'US Social Security Administration (compiled via FiveThirtyEight)',
  'https://raw.githubusercontent.com/fivethirtyeight/data/master/births/US_births_2000-2014_SSA.csv',
  'US',
  'United States (2000–2014)',
  '2000-01-01',
  '2014-12-31',
  62187024,
  'daily',
  '2016.1-ssa',
  'Daily birth counts recorded by the US Social Security Administration from 2000 through 2014, normalized by calendar-day exposure across the 15-year window.',
  'CC BY 4.0',
  'Represents US Social Security number applications/births from 2000–2014.',
  TRUE,
  FALSE
),
(
  '11111111-1111-4111-8111-111111111103',
  'us-cdc-1994-2003',
  'United States Daily Births (CDC/NCHS, 1994–2003)',
  'US Centers for Disease Control and Prevention / NCHS (compiled via FiveThirtyEight)',
  'https://raw.githubusercontent.com/fivethirtyeight/data/master/births/US_births_1994-2003_CDC_NCHS.csv',
  'US',
  'United States (1994–2003)',
  '1994-01-01',
  '2003-12-31',
  39722137,
  'daily',
  '2016.1-cdc',
  'Daily live-birth counts compiled from CDC National Center for Health Statistics natality files (1994–2003), normalized by calendar-day exposure.',
  'CC BY 4.0',
  'Covers US births from 1994–2003 only; includes two leap days (1996, 2000).',
  TRUE,
  FALSE
)
ON CONFLICT (id) DO NOTHING;
