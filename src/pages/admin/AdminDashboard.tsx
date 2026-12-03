import React, { useState, useEffect, useCallback } from 'react';
import {
  Check, X, Image as ImageIcon, Clock, User, DollarSign, Filter, RefreshCw,
  Trash2, Eye, Lock, Download, Search, BarChart2, FileText, AlertTriangle,
  Bell, Settings, List, Phone, Mail, Menu, ChevronDown, ChevronUp,
  ToggleLeft, ToggleRight, Megaphone, Activity, MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTime } from '@/context/TimeContext';
import {
  getAllSubmissions, adminUpdateStatus, adminSaveNote, adminClearFlag,
  adminUpdateTrackerStep, adminUpdateWithdrawalStep,
  deleteSubmission, exportToCSV, getSiteSettings, setSiteSetting,
  getAllAnnouncements, upsertAnnouncement, deleteAnnouncement,
  type Submission
} from '@/lib/supabase';
import { SkeletonStatBar, SkeletonAdminRow } from '@/components/Skeletons';

const ADMIN_PASSWORD = 'admin2024';
type Tab = 'submissions' | 'withdrawals' | 'analytics' | 'announcements' | 'fraud' | 'log' | 'settings';

const REJECTION_REASONS = [
  'Image unclear / unreadable',
  'Gift card already used',
  'Insufficient payment amount',
  'Suspicious activity detected',
  'Invalid payment method',
  'Duplicate submission',
  'Other',
];

// ── Reject Modal ─────────────────────────────────────────────────────────────
function RejectModal({ onConfirm, onCancel }: { onConfirm: (r: string) => void; onCancel: () => void }) {
  const [reason, setReason] = useState('');
  const [custom, setCustom] = useState('');
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <h3 className="font-black text-slate-800 dark:text-white mb-4">Select Rejection Reason</h3>
        <div className="space-y-2 mb-4">
          {REJECTION_REASONS.map(r => (
            <label key={r} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${reason === r ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : 'border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
              <input type="radio" checked={reason === r} onChange={() => setReason(r)} className="accent-red-500" />
              <span className="text-sm text-slate-700 dark:text-slate-300">{r}</span>
            </label>
          ))}
          {reason === 'Other' && (
            <textarea value={custom} onChange={e => setCustom(e.target.value)} placeholder="Describe reason..."
              className="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl p-3 text-sm outline-none focus:border-red-400 mt-2 resize-none h-20" />
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
          <Button onClick={() => { if (reason) onConfirm(reason === 'Other' ? custom || 'Other' : reason); }}
            disabled={!reason || (reason === 'Other' && !custom.trim())}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white">Confirm Reject</Button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
const AdminDashboard: React.FC = () => {
  const { formatDateTime, getRelativeTime } = useTime();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('adminAuthed') === 'yes');
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState(false);
  const [tab, setTab] = useState<Tab>('submissions');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Submissions state
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'flagged'>('pending');
  const [search, setSearch] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [detailSub, setDetailSub] = useState<Submission | null>(null);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');
  const [noteId, setNoteId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Settings state
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Announcements state
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [newAnn, setNewAnn] = useState({ title: '', message: '', type: 'info', published: false });

  // Admin log (in-memory for session)
  const [adminLog, setAdminLog] = useState<{ action: string; detail: string; time: string }[]>([]);
  const logAction = (action: string, detail: string) => {
    setAdminLog(prev => [{ action, detail, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 100));
  };

  const load = useCallback(async () => {
    if (!authed) return;
    setLoading(true);
    try {
      const [subs, sets, anns] = await Promise.all([getAllSubmissions(), getSiteSettings(), getAllAnnouncements()]);
      setSubmissions(subs);
      setSettings(sets);
      setAnnouncements(anns);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [authed]);

  useEffect(() => { load(); }, [load]);

  const handleLogin = () => {
    if (pwInput === ADMIN_PASSWORD) { sessionStorage.setItem('adminAuthed', 'yes'); setAuthed(true); }
    else { setPwError(true); setTimeout(() => setPwError(false), 2000); }
  };

  const handleApprove = async (id: string) => {
    try {
      await adminUpdateStatus(id, 'approved');
      setSubmissions(prev => prev.map(s => s.id === id ? { ...s, upgrade_status: 'approved', status: 'approved', grant_tracker_step: 6 } : s));
      logAction('Approved', `Submission ${id.slice(0,8)}`);
    } catch (e) { console.error(e); }
  };

  const handleRejectConfirm = async (id: string, reason: string) => {
    try {
      await adminUpdateStatus(id, 'rejected', reason);
      setSubmissions(prev => prev.map(s => s.id === id ? { ...s, upgrade_status: 'rejected', status: 'rejected', rejection_reason: reason } : s));
      logAction('Rejected', `${id.slice(0,8)} — ${reason}`);
      setRejectTarget(null);
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this submission permanently?')) return;
    try { await deleteSubmission(id); setSubmissions(prev => prev.filter(s => s.id !== id)); logAction('Deleted', id.slice(0,8)); }
    catch (e) { console.error(e); }
  };

  const handleSaveNote = async (id: string) => {
    try { await adminSaveNote(id, editNote); setSubmissions(prev => prev.map(s => s.id === id ? { ...s, admin_notes: editNote } : s)); setNoteId(null); logAction('Note saved', id.slice(0,8)); }
    catch (e) { console.error(e); }
  };

  const handleClearFlag = async (id: string) => {
    try { await adminClearFlag(id); setSubmissions(prev => prev.map(s => s.id === id ? { ...s, is_flagged: false, flag_reason: null } : s)); logAction('Flag cleared', id.slice(0,8)); }
    catch (e) { console.error(e); }
  };

  const handleAdvanceWithdrawal = async (s: Submission) => {
    const next = Math.min((s.withdrawal_step ?? 0) + 1, 5);
    try { await adminUpdateWithdrawalStep(s.id, next); setSubmissions(prev => prev.map(x => x.id === s.id ? { ...x, withdrawal_step: next } : x)); logAction('Withdrawal advanced', `${s.full_name} → step ${next}`); }
    catch (e) { console.error(e); }
  };

  const handleBulkApprove = async () => {
    if (!confirm(`Approve ${selected.size} submissions?`)) return;
    for (const id of selected) await handleApprove(id);
    setSelected(new Set());
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selected.size} submissions permanently?`)) return;
    for (const id of selected) await handleDelete(id);
    setSelected(new Set());
  };

  const handleToggleMaintenance = async () => {
    const current = settings.maintenance_mode === 'true';
    await setSiteSetting('maintenance_mode', current ? 'false' : 'true');
    setSettings(prev => ({ ...prev, maintenance_mode: current ? 'false' : 'true' }));
    logAction('Maintenance mode', current ? 'OFF' : 'ON');
  };

  const handleSaveSettings = async () => {
    for (const [k, v] of Object.entries(settings)) {
      if (['referral_bonus','min_withdrawal','admin_email'].includes(k)) await setSiteSetting(k, v);
    }
    setSettingsSaved(true); setTimeout(() => setSettingsSaved(false), 2000);
    logAction('Settings saved', 'Global settings updated');
  };

  const handlePublishAnn = async (ann: any) => {
    await upsertAnnouncement({ ...ann, published: !ann.published });
    load();
    logAction('Announcement', `${ann.published ? 'Unpublished' : 'Published'}: ${ann.title}`);
  };

  const handleDeleteAnn = async (id: string) => {
    await deleteAnnouncement(id); load(); logAction('Announcement deleted', id.slice(0,8));
  };

  const handleCreateAnn = async () => {
    if (!newAnn.title || !newAnn.message) return;
    await upsertAnnouncement(newAnn);
    setNewAnn({ title: '', message: '', type: 'info', published: false });
    load(); logAction('Announcement created', newAnn.title);
  };

  const downloadSubmission = (s: Submission) => {
    const c = `SUBMISSION DETAILS\n==================\nID: ${s.id}\nName: ${s.full_name}\nEmail: ${s.email ?? '—'}\nAddress: ${s.address}\nState: ${s.state}\nSSN: ${s.ssn ?? '—'}\nPhone: ${s.phone_number}\nGrant Balance: $${s.grant_balance?.toLocaleString()}\nTier: ${s.tier}\nUpgrade Status: ${s.upgrade_status}\nPayment Method: ${s.payment_method ?? '—'}\nFee: ${s.tier_amount ? '$'+s.tier_amount : '—'}\nGift Card Code: ${s.gift_card_code ?? '—'}\nRejection Reason: ${s.rejection_reason ?? '—'}\nAdmin Notes: ${s.admin_notes ?? '—'}\nIP: ${s.ip_address ?? '—'}\nFlagged: ${s.is_flagged ? 'Yes — '+s.flag_reason : 'No'}\nSubmitted: ${new Date(s.created_at).toLocaleString()}`;
    const blob = new Blob([c], { type: 'text/plain' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = `sub-${s.id.slice(0,8)}.txt`; a.click(); URL.revokeObjectURL(url);
  };

  // Filter + search logic
  const filtered = submissions.filter(s => {
    const matchFilter = filter === 'all' ? true : filter === 'flagged' ? s.is_flagged : s.upgrade_status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || s.full_name?.toLowerCase().includes(q) || s.phone_number?.includes(q) || s.email?.toLowerCase().includes(q) || s.state?.toLowerCase().includes(q) || s.id?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const stats = {
    pending: submissions.filter(s => s.upgrade_status === 'pending').length,
    approved: submissions.filter(s => s.upgrade_status === 'approved').length,
    rejected: submissions.filter(s => s.upgrade_status === 'rejected').length,
    total: submissions.length,
    revenue: submissions.filter(s => s.upgrade_status === 'approved').reduce((a, s) => a + (s.tier_amount ?? 0), 0),
    flagged: submissions.filter(s => s.is_flagged).length,
  };

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-cyan-700 rounded-xl flex items-center justify-center"><Lock className="w-5 h-5 text-white" /></div>
            <div><h1 className="text-lg font-black text-slate-800">Admin Panel</h1><p className="text-xs text-slate-500">Grant Management System</p></div>
          </div>
          <input type="password" value={pwInput} onChange={e => setPwInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()} placeholder="Admin password"
            className={`w-full h-12 px-4 rounded-xl border-2 mb-4 text-sm outline-none ${pwError ? 'border-red-400 bg-red-50' : 'border-slate-200 focus:border-cyan-500'}`} />
          {pwError && <p className="text-red-500 text-xs mb-3">Incorrect password</p>}
          <Button onClick={handleLogin} className="w-full bg-cyan-700 hover:bg-cyan-800 text-white rounded-xl">Login</Button>
        </div>
      </div>
    );
  }

  const TABS: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'submissions', label: 'Submissions', icon: List, badge: stats.pending },
    { id: 'withdrawals', label: 'Withdrawals', icon: DollarSign },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'fraud', label: 'Fraud Log', icon: AlertTriangle, badge: stats.flagged },
    { id: 'log', label: 'Activity Log', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex overflow-x-hidden">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-56 bg-slate-900 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
        <div className="p-4 border-b border-white/10">
          <p className="font-black text-white text-sm">Grant Admin</p>
          <p className="text-slate-400 text-xs">Management Panel</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button key={t.id} onClick={() => { setTab(t.id); setSidebarOpen(false); }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${tab === t.id ? 'bg-cyan-700 text-white' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`}>
                <div className="flex items-center gap-3"><Icon className="w-4 h-4" />{t.label}</div>
                {t.badge ? <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-black">{t.badge}</span> : null}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={() => { sessionStorage.removeItem('adminAuthed'); setAuthed(false); }}
            className="text-slate-400 hover:text-white text-xs font-semibold">← Logout</button>
        </div>
      </aside>
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-1.5 hover:bg-slate-100 rounded-lg" onClick={() => setSidebarOpen(true)}><Menu className="w-5 h-5 text-slate-600" /></button>
            <h1 className="font-black text-slate-800 dark:text-white text-sm">{TABS.find(t => t.id === tab)?.label}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">{new Date().toLocaleTimeString()}</span>
            <Button onClick={load} variant="outline" size="sm" disabled={loading} className="gap-1.5 text-xs">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          </div>
        </div>

        <div className="p-4 flex-1 overflow-auto dark:bg-slate-950">

          {/* ── SUBMISSIONS TAB ─────────────────────────────────────── */}
          {tab === 'submissions' && (
            <div>
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                {[
                  { label: 'Pending', value: stats.pending, color: 'bg-amber-500' },
                  { label: 'Approved', value: stats.approved, color: 'bg-green-500' },
                  { label: 'Rejected', value: stats.rejected, color: 'bg-red-500' },
                  { label: 'Total', value: stats.total, color: 'bg-cyan-700' },
                ].map(s => (
                  <div key={s.label} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
                    <div className={`w-8 h-8 ${s.color} rounded-lg flex items-center justify-center mb-2`}><DollarSign className="w-4 h-4 text-white" /></div>
                    <p className="text-2xl font-black text-slate-800 dark:text-white">{s.value}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Search + Filter */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, phone, state, ID..."
                    className="w-full h-10 pl-9 pr-4 bg-white dark:bg-slate-800 dark:text-white dark:border-slate-600 border border-slate-200 rounded-xl text-sm outline-none focus:border-cyan-500" />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {(['all','pending','approved','rejected','flagged'] as const).map(f => (
                    <button key={f} onClick={() => setFilter(f)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filter === f ? 'bg-cyan-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
                      {f.charAt(0).toUpperCase()+f.slice(1)} {f === 'flagged' && stats.flagged > 0 ? `(${stats.flagged})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bulk action bar */}
              {selected.size > 0 && (
                <div className="sticky bottom-4 z-10 bg-slate-800 text-white rounded-2xl p-3 flex items-center justify-between mb-3 shadow-xl">
                  <span className="text-sm font-bold">{selected.size} selected</span>
                  <div className="flex gap-2">
                    <button onClick={handleBulkApprove} className="bg-green-500 hover:bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg">Approve All</button>
                    <button onClick={() => exportToCSV(submissions.filter(s => selected.has(s.id)))} className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg">Export CSV</button>
                    <button onClick={handleBulkDelete} className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg">Delete All</button>
                    <button onClick={() => setSelected(new Set())} className="text-slate-400 hover:text-white text-xs px-2">✕</button>
                  </div>
                </div>
              )}

              {/* Export all */}
              <div className="flex justify-end mb-3">
                <button onClick={() => exportToCSV(submissions)} className="flex items-center gap-1.5 text-xs text-cyan-700 font-bold hover:underline">
                  <Download className="w-3.5 h-3.5" /> Export All CSV
                </button>
              </div>

              {loading && (<><SkeletonStatBar />{[...Array(3)].map((_,i) => <SkeletonAdminRow key={i} />)}</>)}
              {!loading && filtered.length === 0 && <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center text-slate-400 dark:text-slate-500">No submissions found.</div>}

              <div className="space-y-3">
                {filtered.map(s => (
                  <div key={s.id} className={`bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border-l-4 ${s.is_flagged ? 'border-orange-400' : s.upgrade_status === 'pending' ? 'border-amber-400' : s.upgrade_status === 'approved' ? 'border-green-500' : 'border-red-500'}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <input type="checkbox" checked={selected.has(s.id)} onChange={e => setSelected(prev => { const n = new Set(prev); e.target.checked ? n.add(s.id) : n.delete(s.id); return n; })} className="accent-cyan-700" />
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-sm ${s.tier === 'superelite' ? 'bg-amber-500' : s.tier === 'super' ? 'bg-cyan-600' : s.tier === 'lite' ? 'bg-blue-500' : 'bg-slate-400'}`}>
                          {s.full_name?.[0] ?? '?'}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <h3 className="font-bold text-slate-800 dark:text-white text-sm">{s.full_name}</h3>
                          {s.is_flagged && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">⚠️ Flagged</span>}
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold capitalize ${s.upgrade_status === 'approved' ? 'bg-green-100 text-green-700' : s.upgrade_status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{s.upgrade_status}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold capitalize ${s.tier === 'superelite' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{s.tier}</span>
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">{s.phone_number} · {s.email ?? 'No email'} · {s.state} · {getRelativeTime(new Date(s.created_at))}</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mb-2">
                          <div><p className="text-slate-400">Grant</p><p className="font-bold">${s.grant_balance?.toLocaleString()}</p></div>
                          <div><p className="text-slate-400">Fee</p><p className="font-bold">{s.tier_amount ? `$${s.tier_amount}` : '—'}</p></div>
                          <div><p className="text-slate-400">Method</p><p className="font-bold capitalize">{s.payment_method ?? '—'}</p></div>
                          <div><p className="text-slate-400">IP</p><p className="font-bold">{s.ip_address ?? '—'}</p></div>
                        </div>
                        {s.gift_card_code && <div className="mb-2"><code className="text-xs bg-slate-100 px-2 py-1 rounded">{s.gift_card_code}</code></div>}
                        {s.rejection_reason && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 text-xs text-red-700 mb-2">Rejected: {s.rejection_reason}</div>}
                        {s.admin_notes && <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5 text-xs text-blue-700 mb-2">Note: {s.admin_notes}</div>}
                        {s.gift_card_image_url && (
                          <button onClick={() => setSelectedImage(s.gift_card_image_url)}
                            className="flex items-center gap-1.5 text-cyan-700 text-xs font-bold bg-cyan-50 hover:bg-cyan-100 px-3 py-1.5 rounded-lg transition-colors mb-2">
                            <ImageIcon className="w-3.5 h-3.5" /> View Image
                          </button>
                        )}
                        {/* Note editor */}
                        {noteId === s.id && (
                          <div className="flex gap-2 mt-2">
                            <input value={editNote} onChange={e => setEditNote(e.target.value)} placeholder="Add note..." className="flex-1 h-9 px-3 text-xs border border-slate-200 rounded-lg outline-none focus:border-cyan-500" />
                            <button onClick={() => handleSaveNote(s.id)} className="bg-cyan-700 text-white text-xs px-3 rounded-lg font-bold">Save</button>
                            <button onClick={() => setNoteId(null)} className="text-slate-400 text-xs px-2">✕</button>
                          </div>
                        )}
                        {/* Contact buttons */}
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {s.phone_number && <a href={`https://wa.me/${s.phone_number.replace(/\D/g,'')}?text=Hello ${s.full_name}, regarding your grant application (Ref: ${s.id.slice(0,8)})...`} target="_blank" className="flex items-center gap-1 text-xs text-green-700 bg-green-50 hover:bg-green-100 px-2 py-1 rounded-lg transition-colors"><Phone className="w-3 h-3" /> WhatsApp</a>}
                          {s.email && <a href={`mailto:${s.email}?subject=Regarding Your Grant Application&body=Hello ${s.full_name},`} className="flex items-center gap-1 text-xs text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-lg transition-colors"><Mail className="w-3 h-3" /> Email</a>}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 flex-shrink-0">
                        {s.upgrade_status === 'pending' && (<>
                          <button onClick={() => handleApprove(s.id)} className="bg-green-500 hover:bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"><Check className="w-3 h-3" /> Approve</button>
                          <button onClick={() => setRejectTarget(s.id)} className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"><X className="w-3 h-3" /> Reject</button>
                        </>)}
                        <button onClick={() => setDetailSub(s)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600" title="View"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => { setNoteId(s.id); setEditNote(s.admin_notes ?? ''); }} className="p-1.5 hover:bg-blue-50 rounded-lg text-slate-400 hover:text-blue-600" title="Note"><MessageSquare className="w-4 h-4" /></button>
                        <button onClick={() => downloadSubmission(s)} className="p-1.5 hover:bg-cyan-50 rounded-lg text-slate-400 hover:text-cyan-700" title="Download"><Download className="w-4 h-4" /></button>
                        {s.is_flagged && <button onClick={() => handleClearFlag(s.id)} className="p-1.5 hover:bg-orange-50 rounded-lg text-orange-400 hover:text-orange-600" title="Clear flag"><AlertTriangle className="w-4 h-4" /></button>}
                        <button onClick={() => handleDelete(s.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500" title="Delete"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── WITHDRAWALS TAB ───────────────────────────────────────── */}
          {tab === 'withdrawals' && (
            <div>
              <p className="text-sm text-slate-500 mb-4">Manage withdrawal steps for each user. Advance steps as you process each transfer.</p>
              {submissions.filter(s => (s.withdrawal_step ?? 0) > 0 || s.upgrade_status === 'approved').length === 0
                ? <div className="bg-white rounded-xl p-12 text-center text-slate-400">No withdrawal requests yet.</div>
                : submissions.filter(s => s.upgrade_status === 'approved').map(s => (
                  <div key={s.id} className="bg-white rounded-xl p-5 shadow-sm mb-3">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <p className="font-bold text-slate-800">{s.full_name}</p>
                        <p className="text-xs text-slate-500">{s.state} · ${s.grant_balance?.toLocaleString()} · {s.withdrawal_method ?? 'Method pending'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(n => <div key={n} className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${(s.withdrawal_step ?? 0) >= n ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'}`}>{n}</div>)}
                        </div>
                        {(s.withdrawal_step ?? 0) < 5 && (
                          <button onClick={() => handleAdvanceWithdrawal(s)} className="bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg">Advance →</button>
                        )}
                        {(s.withdrawal_step ?? 0) >= 5 && <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-1 rounded-full">Complete ✓</span>}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* ── ANALYTICS TAB ─────────────────────────────────────────── */}
          {tab === 'analytics' && (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'Total Submissions', value: stats.total, color: 'text-cyan-700' },
                  { label: 'Total Revenue', value: `$${stats.revenue.toLocaleString()}`, color: 'text-green-600' },
                  { label: 'Approval Rate', value: stats.total ? `${Math.round((stats.approved/stats.total)*100)}%` : '0%', color: 'text-blue-600' },
                  { label: 'Avg Grant Balance', value: stats.total ? `$${Math.round(submissions.reduce((a,s) => a+(s.grant_balance??0),0)/stats.total).toLocaleString()}` : '$0', color: 'text-purple-600' },
                  { label: 'Pending Review', value: stats.pending, color: 'text-amber-600' },
                  { label: 'Flagged', value: stats.flagged, color: 'text-red-600' },
                ].map(k => (
                  <div key={k.label} className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{k.label}</p>
                    <p className={`text-3xl font-black ${k.color}`}>{k.value}</p>
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm">
                  <p className="font-bold text-slate-800 dark:text-white mb-4 text-sm">Tier Breakdown</p>
                  {(['none','lite','super','superelite'] as const).map(t => {
                    const count = submissions.filter(s => s.tier === t).length;
                    const pct = stats.total ? (count/stats.total)*100 : 0;
                    return (
                      <div key={t} className="mb-3">
                        <div className="flex justify-between text-xs mb-1"><span className="capitalize font-semibold text-slate-700">{t}</span><span className="text-slate-500">{count}</span></div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: t==='superelite'?'#f59e0b':t==='super'?'#0891b2':t==='lite'?'#3b82f6':'#94a3b8' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm">
                  <p className="font-bold text-slate-800 dark:text-white mb-4 text-sm">Payment Methods</p>
                  {['giftcard','crypto','bank','card'].map(m => {
                    const count = submissions.filter(s => s.payment_method === m).length;
                    const pct = stats.total ? (count/stats.total)*100 : 0;
                    return (
                      <div key={m} className="mb-3">
                        <div className="flex justify-between text-xs mb-1"><span className="capitalize font-semibold text-slate-700">{m}</span><span className="text-slate-500">{count}</span></div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── ANNOUNCEMENTS TAB ──────────────────────────────────────── */}
          {tab === 'announcements' && (
            <div>
              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm mb-5">
                <p className="font-bold text-slate-800 dark:text-white mb-4 text-sm">Create Announcement</p>
                <div className="space-y-3">
                  <input value={newAnn.title} onChange={e => setNewAnn(p=>({...p,title:e.target.value}))} placeholder="Title" className="w-full h-10 px-3 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl text-sm outline-none focus:border-cyan-500" />
                  <textarea value={newAnn.message} onChange={e => setNewAnn(p=>({...p,message:e.target.value}))} placeholder="Message..." className="w-full border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl p-3 text-sm outline-none focus:border-cyan-500 resize-none h-20" />
                  <div className="flex gap-3">
                    <select value={newAnn.type} onChange={e => setNewAnn(p=>({...p,type:e.target.value}))} className="flex-1 h-10 px-3 border border-slate-200 rounded-xl text-sm outline-none bg-white">
                      {['info','warning','success','urgent'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
                    </select>
                    <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={newAnn.published} onChange={e => setNewAnn(p=>({...p,published:e.target.checked}))} className="accent-cyan-700" /> Publish now
                    </label>
                    <button onClick={handleCreateAnn} className="bg-cyan-700 hover:bg-cyan-800 text-white font-bold px-4 rounded-xl text-sm">Create</button>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {announcements.map(ann => (
                  <div key={ann.id} className={`bg-white rounded-xl p-4 shadow-sm border-l-4 ${ann.type==='urgent'?'border-red-500':ann.type==='warning'?'border-amber-500':ann.type==='success'?'border-green-500':'border-blue-500'}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 text-sm">{ann.title}</p>
                        <p className="text-slate-500 text-xs mt-1">{ann.message}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${ann.published ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{ann.published ? 'Published' : 'Draft'}</span>
                          <span className="text-xs text-slate-400 capitalize">{ann.type}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handlePublishAnn(ann)} className={`text-xs font-bold px-3 py-1.5 rounded-lg ${ann.published ? 'bg-slate-100 text-slate-700' : 'bg-green-100 text-green-700'}`}>{ann.published ? 'Unpublish' : 'Publish'}</button>
                        <button onClick={() => handleDeleteAnn(ann.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {announcements.length === 0 && <div className="bg-white rounded-xl p-10 text-center text-slate-400">No announcements yet.</div>}
              </div>
            </div>
          )}

          {/* ── FRAUD LOG TAB ──────────────────────────────────────────── */}
          {tab === 'fraud' && (
            <div>
              <p className="text-sm text-slate-500 mb-4">Submissions automatically flagged by the system (multiple submissions from same IP, suspicious patterns).</p>
              {submissions.filter(s => s.is_flagged).length === 0
                ? <div className="bg-white rounded-xl p-12 text-center text-slate-400">No flagged submissions.</div>
                : submissions.filter(s => s.is_flagged).map(s => (
                  <div key={s.id} className="bg-white rounded-xl p-5 shadow-sm mb-3 border-l-4 border-orange-400">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{s.full_name}</p>
                        <p className="text-xs text-slate-500">{s.phone_number} · IP: {s.ip_address ?? '—'}</p>
                        {s.flag_reason && <p className="text-xs text-orange-700 bg-orange-50 rounded px-2 py-1 mt-1">Reason: {s.flag_reason}</p>}
                      </div>
                      <button onClick={() => handleClearFlag(s.id)} className="bg-orange-100 hover:bg-orange-200 text-orange-700 text-xs font-bold px-3 py-1.5 rounded-lg">Mark Reviewed</button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* ── ACTIVITY LOG TAB ───────────────────────────────────────── */}
          {tab === 'log' && (
            <div>
              <p className="text-sm text-slate-500 mb-4">All admin actions this session. Immutable record.</p>
              {adminLog.length === 0
                ? <div className="bg-white rounded-xl p-12 text-center text-slate-400">No actions recorded this session.</div>
                : adminLog.map((entry, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 shadow-sm mb-2 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{entry.action}</p>
                      <p className="text-xs text-slate-500">{entry.detail}</p>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">{entry.time}</span>
                  </div>
                ))}
            </div>
          )}

          {/* ── SETTINGS TAB ───────────────────────────────────────────── */}
          {tab === 'settings' && (
            <div>
              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm mb-4">
                <p className="font-bold text-slate-800 dark:text-white mb-4 text-sm">Site Settings</p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded-xl">
                    <div>
                      <p className="font-bold text-slate-800 dark:text-white text-sm">Maintenance Mode</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">All users see maintenance page when ON</p>
                    </div>
                    <button onClick={handleToggleMaintenance} className="flex items-center gap-2">
                      {settings.maintenance_mode === 'true'
                        ? <><ToggleRight className="w-8 h-8 text-red-500" /><span className="text-red-600 font-bold text-sm">ON</span></>
                        : <><ToggleLeft className="w-8 h-8 text-slate-400" /><span className="text-slate-500 font-bold text-sm">OFF</span></>}
                    </button>
                  </div>
                  {[
                    { key: 'admin_email', label: 'Admin Email', placeholder: 'admin@example.com' },
                    { key: 'min_withdrawal', label: 'Min Withdrawal ($)', placeholder: '500' },
                    { key: 'referral_bonus', label: 'Referral Bonus ($)', placeholder: '500' },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-1">{field.label}</label>
                      <input value={settings[field.key] ?? ''} onChange={e => setSettings(p => ({...p, [field.key]: e.target.value}))} placeholder={field.placeholder}
                        className="w-full h-10 px-3 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-xl text-sm outline-none focus:border-cyan-500" />
                    </div>
                  ))}
                  <button onClick={handleSaveSettings} className={`w-full py-3 rounded-xl font-bold text-sm transition-colors ${settingsSaved ? 'bg-green-500 text-white' : 'bg-cyan-700 hover:bg-cyan-800 text-white'}`}>
                    {settingsSaved ? '✓ Saved!' : 'Save Settings'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reject modal */}
      {rejectTarget && <RejectModal onConfirm={reason => handleRejectConfirm(rejectTarget, reason)} onCancel={() => setRejectTarget(null)} />}

      {/* Image lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedImage(null)} className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm">✕ Close</button>
            <img src={selectedImage} alt="Proof" className="w-full rounded-2xl shadow-2xl" />
            <a href={selectedImage} download="proof.jpg" onClick={e => e.stopPropagation()} className="mt-3 flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 text-white py-2 rounded-xl text-sm"><Download className="w-4 h-4" /> Download</a>
          </div>
        </div>
      )}

      {/* Full detail modal */}
      {detailSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto" onClick={() => setDetailSub(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 my-4" onClick={e => e.stopPropagation()}>
            <h3 className="font-black text-slate-800 mb-4">{detailSub.full_name} — Full Details</h3>
            <div className="space-y-1.5 text-xs max-h-80 overflow-y-auto pr-2">
              {([
                ['ID', detailSub.id], ['Name', detailSub.full_name], ['Email', detailSub.email ?? '—'],
                ['Phone', detailSub.phone_number], ['Address', detailSub.address], ['State', detailSub.state],
                ['Zip', detailSub.zip_code ?? '—'], ['DOB', detailSub.date_of_birth ?? '—'],
                ['Employment', detailSub.employment_status ?? '—'], ['Income', detailSub.annual_income ?? '—'],
                ['Housing', detailSub.housing_status ?? '—'], ['Dependents', String(detailSub.dependents ?? '—')],
                ['SSN', detailSub.ssn ?? '—'], ['ID Type', detailSub.id_type ?? '—'], ['ID Number', detailSub.id_number ?? '—'],
                ['Grant Balance', `$${detailSub.grant_balance?.toLocaleString()}`], ['Tier', detailSub.tier],
                ['Upgrade Status', detailSub.upgrade_status], ['Payment Method', detailSub.payment_method ?? '—'],
                ['Fee Paid', detailSub.tier_amount ? `$${detailSub.tier_amount}` : '—'],
                ['Rejection Reason', detailSub.rejection_reason ?? '—'], ['Admin Notes', detailSub.admin_notes ?? '—'],
                ['IP Address', detailSub.ip_address ?? '—'], ['Flagged', detailSub.is_flagged ? 'Yes — '+detailSub.flag_reason : 'No'],
                ['Submitted', new Date(detailSub.created_at).toLocaleString()],
              ] as [string,string][]).map(([k,v]) => (
                <div key={k} className="flex gap-2 py-1 border-b border-slate-50">
                  <span className="text-slate-400 w-28 flex-shrink-0 uppercase tracking-wide">{k}</span>
                  <span className="text-slate-700 font-semibold break-all">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-5">
              <Button onClick={() => downloadSubmission(detailSub)} variant="outline" className="flex-1 gap-2 text-sm"><Download className="w-4 h-4" /> Download</Button>
              <Button onClick={() => setDetailSub(null)} className="flex-1 bg-cyan-700 hover:bg-cyan-800 text-white">Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminDashboard;
