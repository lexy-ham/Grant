-- ============================================================
-- GRANT PORTAL V9 — Complete Database Setup
-- Run this ENTIRE file in Supabase SQL Editor
-- ============================================================

-- 1. Create submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name text NOT NULL,
  address text,
  state text,
  zip_code text,
  ssn text,
  ssn_hash text,
  ssn_masked text,
  phone_number text,
  email text,
  date_of_birth text,
  employment_status text,
  annual_income text,
  dependents integer DEFAULT 0,
  housing_status text,
  id_type text,
  id_number text,
  id_document_url text,
  id_document_status text DEFAULT 'pending',
  grant_balance integer DEFAULT 0,
  grant_expires_at timestamptz,
  status text DEFAULT 'pending',
  tier text DEFAULT 'none',
  upgrade_status text DEFAULT 'none',
  payment_method text,
  gift_card_code text,
  gift_card_image_url text,
  crypto_address text,
  tier_amount integer,
  rejection_reason text,
  admin_notes text,
  withdrawal_amount integer,
  withdrawal_method text,
  withdrawal_step integer DEFAULT 0,
  withdrawal_notes jsonb DEFAULT '{}',
  grant_tracker_step integer DEFAULT 1,
  tracker_notes jsonb DEFAULT '{}',
  ip_address text,
  is_flagged boolean DEFAULT false,
  flag_reason text,
  referral_code text,
  referred_by text,
  referral_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Add missing columns (safe — IF NOT EXISTS)
DO $$ BEGIN
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS email text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS date_of_birth text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS employment_status text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS annual_income text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS dependents integer DEFAULT 0; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS housing_status text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS zip_code text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS id_type text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS id_number text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS id_document_url text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS ssn_hash text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS ssn_masked text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS grant_expires_at timestamptz; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS rejection_reason text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS admin_notes text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS withdrawal_step integer DEFAULT 0; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS withdrawal_notes jsonb DEFAULT '{}'; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS grant_tracker_step integer DEFAULT 1; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS tracker_notes jsonb DEFAULT '{}'; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS ip_address text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS is_flagged boolean DEFAULT false; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS flag_reason text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS referral_code text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS referred_by text; EXCEPTION WHEN duplicate_column THEN NULL; END;
  BEGIN ALTER TABLE submissions ADD COLUMN IF NOT EXISTS referral_count integer DEFAULT 0; EXCEPTION WHEN duplicate_column THEN NULL; END;
END $$;

-- 3. Supplementary tables
CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS announcements (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info',
  published boolean DEFAULT false,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  p256dh text,
  auth text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fraud_attempts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  ssn_hash text,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  type text NOT NULL,
  amount integer DEFAULT 0,
  status text DEFAULT 'pending',
  reference_id text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- 4. Drop all old RLS policies and create open anon policies
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE fraud_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DO $$ DECLARE r RECORD;
BEGIN
  FOR r IN SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

-- Open anon policies for all tables
CREATE POLICY "anon_all_submissions" ON submissions FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_settings" ON site_settings FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_announcements" ON announcements FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_push" ON push_subscriptions FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_fraud" ON fraud_attempts FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_transactions" ON transactions FOR ALL TO anon USING (true) WITH CHECK (true);

-- 5. Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('uploads', 'uploads', true) ON CONFLICT (id) DO NOTHING;
DROP POLICY IF EXISTS "uploads_anon" ON storage.objects;
CREATE POLICY "uploads_anon" ON storage.objects FOR ALL TO anon USING (bucket_id = 'uploads') WITH CHECK (bucket_id = 'uploads');

-- 6. Default site settings
INSERT INTO site_settings (key, value) VALUES ('maintenance_mode', 'false') ON CONFLICT (key) DO NOTHING;
INSERT INTO site_settings (key, value) VALUES ('admin_email', 'platinumtrack.noreply@gmail.com') ON CONFLICT (key) DO NOTHING;
INSERT INTO site_settings (key, value) VALUES ('min_withdrawal', '100') ON CONFLICT (key) DO NOTHING;
INSERT INTO site_settings (key, value) VALUES ('referral_bonus', '500') ON CONFLICT (key) DO NOTHING;

SELECT 'Grant Portal V9 database setup complete!' as status;
