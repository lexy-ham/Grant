import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Submission {
  id: string;
  full_name: string;
  address: string;
  state: string;
  ssn: string;
  ssn_masked?: string;
  phone_number: string;
  email?: string;
  date_of_birth?: string;
  employment_status?: string;
  annual_income?: string;
  dependents?: number;
  housing_status?: string;
  zip_code?: string;
  id_type?: string;
  id_number?: string;
  id_document_url?: string;
  grant_balance: number;
  grant_expires_at?: string;
  status: 'pending' | 'approved' | 'rejected';
  tier: 'none' | 'lite' | 'super' | 'superelite';
  upgrade_status: 'none' | 'pending' | 'approved' | 'rejected';
  payment_method: string | null;
  gift_card_code: string | null;
  gift_card_image_url: string | null;
  crypto_address: string | null;
  tier_amount: number | null;
  rejection_reason?: string | null;
  admin_notes?: string | null;
  withdrawal_amount?: number | null;
  withdrawal_method?: string | null;
  withdrawal_step?: number;
  grant_tracker_step?: number;
  tracker_notes?: Record<string, string>;
  ip_address?: string | null;
  is_flagged?: boolean;
  flag_reason?: string | null;
  referral_code?: string | null;
  referred_by?: string | null;
  created_at: string;
  updated_at: string;
}

// ── Core ─────────────────────────────────────────────────────────────────────
export async function createSubmission(data: {
  fullName: string; address: string; state: string; ssn: string;
  phoneNumber: string; grantBalance: number; email?: string;
  dateOfBirth?: string; employmentStatus?: string; annualIncome?: string;
  dependents?: number; housingStatus?: string; zipCode?: string;
  idType?: string; idNumber?: string; ipAddress?: string;
}) {
  const { data: row, error } = await supabase.from('submissions').insert({
    full_name: data.fullName, address: data.address, state: data.state,
    ssn: data.ssn, ssn_masked: data.ssn ? `***-**-${data.ssn.slice(-4)}` : null,
    phone_number: data.phoneNumber, grant_balance: data.grantBalance,
    email: data.email ?? null, date_of_birth: data.dateOfBirth ?? null,
    employment_status: data.employmentStatus ?? null, annual_income: data.annualIncome ?? null,
    dependents: data.dependents ?? null, housing_status: data.housingStatus ?? null,
    zip_code: data.zipCode ?? null, id_type: data.idType ?? null, id_number: data.idNumber ?? null,
    ip_address: data.ipAddress ?? null,
    ssn_hash: null, // set by caller after hashing
    status: 'pending', tier: 'none', upgrade_status: 'none',
    grant_tracker_step: 1, withdrawal_step: 0,
    payment_method: null, gift_card_code: null, gift_card_image_url: null,
    crypto_address: null, tier_amount: null,
  }).select().single();
  if (error) throw error;
  return row as Submission;
}

export async function getSubmission(id: string) {
  const { data, error } = await supabase.from('submissions').select('*').eq('id', id).single();
  if (error) throw error;
  return data as Submission;
}

export async function updateSubmissionUpgrade(id: string, payload: {
  paymentMethod: string; giftCardCode?: string; giftCardImageUrl?: string;
  cryptoAddress?: string; tierAmount: number; tier: string;
}) {
  const { data, error } = await supabase.from('submissions').update({
    upgrade_status: 'pending', payment_method: payload.paymentMethod,
    gift_card_code: payload.giftCardCode ?? null, gift_card_image_url: payload.giftCardImageUrl ?? null,
    crypto_address: payload.cryptoAddress ?? null, tier_amount: payload.tierAmount, tier: payload.tier,
    grant_tracker_step: 5, updated_at: new Date().toISOString(),
  }).eq('id', id).select().single();
  if (error) throw error;
  return data as Submission;
}

// ── Admin ─────────────────────────────────────────────────────────────────────
export async function getAllSubmissions() {
  const { data, error } = await supabase.from('submissions').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data as Submission[];
}

export async function adminUpdateStatus(id: string, upgradeStatus: 'approved' | 'rejected', rejectionReason?: string) {
  const { data, error } = await supabase.from('submissions').update({
    upgrade_status: upgradeStatus,
    status: upgradeStatus === 'approved' ? 'approved' : 'rejected',
    rejection_reason: rejectionReason ?? null,
    grant_tracker_step: upgradeStatus === 'approved' ? 6 : 0,
    updated_at: new Date().toISOString(),
  }).eq('id', id).select().single();
  if (error) throw error;
  return data as Submission;
}

export async function adminSaveNote(id: string, note: string) {
  const { data, error } = await supabase.from('submissions')
    .update({ admin_notes: note, updated_at: new Date().toISOString() }).eq('id', id).select().single();
  if (error) throw error;
  return data as Submission;
}

export async function adminUpdateTrackerStep(id: string, step: number, notes?: Record<string, string>) {
  const { data, error } = await supabase.from('submissions')
    .update({ grant_tracker_step: step, tracker_notes: notes ?? {}, updated_at: new Date().toISOString() }).eq('id', id).select().single();
  if (error) throw error;
  return data as Submission;
}

export async function adminUpdateWithdrawalStep(id: string, step: number) {
  const { data, error } = await supabase.from('submissions')
    .update({ withdrawal_step: step, updated_at: new Date().toISOString() }).eq('id', id).select().single();
  if (error) throw error;
  return data as Submission;
}

export async function adminClearFlag(id: string) {
  const { data, error } = await supabase.from('submissions')
    .update({ is_flagged: false, flag_reason: null, updated_at: new Date().toISOString() }).eq('id', id).select().single();
  if (error) throw error;
  return data as Submission;
}

export async function deleteSubmission(id: string) {
  const { error } = await supabase.from('submissions').delete().eq('id', id);
  if (error) throw error;
}

// ── Settings ──────────────────────────────────────────────────────────────────
export async function getSiteSettings() {
  const { data } = await supabase.from('site_settings').select('*');
  const map: Record<string, string> = {};
  (data ?? []).forEach((row: any) => { map[row.key] = row.value; });
  return map;
}

export async function setSiteSetting(key: string, value: string) {
  const { error } = await supabase.from('site_settings').upsert({ key, value }, { onConflict: 'key' });
  if (error) throw error;
}

export async function checkMaintenanceMode(): Promise<boolean> {
  try {
    const { data } = await supabase.from('site_settings').select('value').eq('key', 'maintenance_mode').single();
    return data?.value === 'true';
  } catch { return false; }
}

// ── Announcements ─────────────────────────────────────────────────────────────
export async function getAnnouncements() {
  const { data } = await supabase.from('announcements').select('*').eq('published', true).order('created_at', { ascending: false });
  return data ?? [];
}

export async function getAllAnnouncements() {
  const { data } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
  return data ?? [];
}

export async function upsertAnnouncement(ann: { id?: string; title: string; message: string; type: string; published: boolean; expires_at?: string }) {
  if (ann.id) {
    const { error } = await supabase.from('announcements').update(ann).eq('id', ann.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('announcements').insert(ann);
    if (error) throw error;
  }
}

export async function deleteAnnouncement(id: string) {
  const { error } = await supabase.from('announcements').delete().eq('id', id);
  if (error) throw error;
}

// ── Storage ───────────────────────────────────────────────────────────────────
export async function uploadGiftCardImage(file: File, submissionId: string) {
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `gift-cards/${submissionId}.${ext}`;
  const { error } = await supabase.storage.from('uploads').upload(path, file, { upsert: true });
  if (error) throw error;
  return supabase.storage.from('uploads').getPublicUrl(path).data.publicUrl;
}

// ── CSV Export ────────────────────────────────────────────────────────────────
export function exportToCSV(submissions: Submission[]) {
  const headers = ['ID','Name','Email','Phone','State','SSN','Grant Balance','Tier','Upgrade Status','Payment Method','Fee','Rejection Reason','Admin Notes','IP','Flagged','Submitted'];
  const rows = submissions.map(s => [
    s.id, s.full_name, s.email ?? '', s.phone_number, s.state,
    s.ssn ?? '', `$${s.grant_balance}`, s.tier, s.upgrade_status,
    s.payment_method ?? '', s.tier_amount ? `$${s.tier_amount}` : '',
    s.rejection_reason ?? '', s.admin_notes ?? '',
    s.ip_address ?? '', s.is_flagged ? 'Yes' : 'No',
    new Date(s.created_at).toLocaleString(),
  ]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `submissions-${Date.now()}.csv`; a.click();
  URL.revokeObjectURL(url);
}

// ── Duplicate SSN check ───────────────────────────────────────────────────────
export async function checkDuplicateSSN(ssnHash: string): Promise<boolean> {
  const { data } = await supabase
    .from('submissions')
    .select('id')
    .eq('ssn_hash', ssnHash)
    .limit(1);
  return (data ?? []).length > 0;
}

export async function logFraudAttempt(ssnHash: string, ipAddress: string, userAgent: string) {
  await supabase.from('fraud_attempts').insert({
    ssn_hash: ssnHash,
    ip_address: ipAddress,
    user_agent: userAgent,
  });
}

