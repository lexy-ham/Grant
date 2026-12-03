-- ============================================================
-- RUN THIS IN YOUR SUPABASE SQL EDITOR TO FIX ALL RLS ISSUES
-- ============================================================

-- 1. DROP all old policies
DROP POLICY IF EXISTS "Anyone can insert" ON submissions;
DROP POLICY IF EXISTS "Anyone can read own" ON submissions;
DROP POLICY IF EXISTS "Anyone can update own" ON submissions;
DROP POLICY IF EXISTS "open" ON submissions;
DROP POLICY IF EXISTS "Public uploads" ON storage.objects;
DROP POLICY IF EXISTS "Public reads" ON storage.objects;

-- 2. SUBMISSIONS TABLE - allow all operations (anon key)
CREATE POLICY "allow_insert" ON submissions FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "allow_select" ON submissions FOR SELECT TO anon USING (true);
CREATE POLICY "allow_update" ON submissions FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "allow_delete" ON submissions FOR DELETE TO anon USING (true);

-- 3. STORAGE BUCKET - allow upload + read
INSERT INTO storage.buckets (id, name, public) VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "allow_storage_insert" ON storage.objects FOR INSERT TO anon WITH CHECK (bucket_id = 'uploads');
CREATE POLICY "allow_storage_select" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'uploads');
CREATE POLICY "allow_storage_update" ON storage.objects FOR UPDATE TO anon USING (bucket_id = 'uploads');

-- 4. Make sure RLS is enabled
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
