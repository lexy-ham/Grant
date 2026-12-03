import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Bell, Settings, Banknote, FileText, ChevronRight, Download, TrendingUp, CheckCircle, XCircle, Clock, Moon, Sun, User, Shield, GitBranch, Wallet } from 'lucide-react';
import { useTime } from '@/context/TimeContext';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import NotificationPanel from '@/components/NotificationPanel';
import SettingsModal from '@/components/SettingsModal';
import PinModal from '@/components/PinModal';
import CustomerServiceModal from '@/components/CustomerServiceModal';
import { openReceipt } from '@/lib/receipt';
import { DashboardSkeleton } from '@/components/Skeletons';

interface Activity {
  id: string; title: string; date: string; amount?: string;
  status: 'Pending' | 'Completed' | 'Rejected' | 'Processing';
  type: 'withdrawal' | 'upgrade' | 'system'; receiptData?: () => void;
}

// ── Animated Clock ────────────────────────────────────────────────────────────
function AnimatedClock({ time }: { time: Date }) {
  const [prev, setPrev] = useState({ h: '', m: '', s: '' });
  const [flip, setFlip] = useState({ h: false, m: false, s: false });

  const pad = (n: number) => String(n).padStart(2, '0');
  const h = pad(time.getHours() > 12 ? time.getHours() - 12 : time.getHours() || 12);
  const m = pad(time.getMinutes());
  const s = pad(time.getSeconds());
  const ampm = time.getHours() >= 12 ? 'PM' : 'AM';

  useEffect(() => {
    if (h !== prev.h) { setFlip(f => ({ ...f, h: true })); setTimeout(() => setFlip(f => ({ ...f, h: false })), 300); }
    if (m !== prev.m) { setFlip(f => ({ ...f, m: true })); setTimeout(() => setFlip(f => ({ ...f, m: false })), 300); }
    if (s !== prev.s) { setFlip(f => ({ ...f, s: true })); setTimeout(() => setFlip(f => ({ ...f, s: false })), 300); }
    setPrev({ h, m, s });
  }, [h, m, s]);

  const Digit = ({ val, flipping }: { val: string; flipping: boolean }) => (
    <div className={`relative bg-gradient-to-b from-slate-800 to-slate-900 dark:from-slate-700 dark:to-slate-800 rounded-lg px-3 py-1.5 min-w-[2.8rem] text-center shadow-inner border border-slate-700/50 overflow-hidden`}>
      <span className={`text-2xl font-black text-cyan-300 font-mono tracking-tight block transition-all duration-300 ${flipping ? 'translate-y-1 opacity-60' : 'translate-y-0 opacity-100'}`} style={{ textShadow: '0 0 12px rgba(34,211,238,0.6)' }}>
        {val}
      </span>
      <div className="absolute inset-x-0 top-1/2 h-px bg-black/30" />
    </div>
  );

  return (
    <div className="flex items-center gap-1.5 animate-clock-pulse">
      <Digit val={h} flipping={flip.h} />
      <span className="text-cyan-400 text-xl font-black animate-pulse" style={{ animationDuration: '1s' }}>:</span>
      <Digit val={m} flipping={flip.m} />
      <span className="text-cyan-400 text-xl font-black animate-pulse" style={{ animationDuration: '1s' }}>:</span>
      <Digit val={s} flipping={flip.s} />
      <span className="text-cyan-300 text-xs font-bold ml-1 self-end pb-1.5">{ampm}</span>
    </div>
  );
}

// ── Grant Info Modal ──────────────────────────────────────────────────────────
function GrantInfoModal({ isOpen, onClose, user }: { isOpen: boolean; onClose: () => void; user: any }) {
  if (!isOpen || !user) return null;
  const tierColors: Record<string, string> = {
    superelite: 'from-amber-500 to-orange-500',
    super: 'from-cyan-600 to-teal-600',
    lite: 'from-blue-600 to-indigo-600',
    none: 'from-slate-600 to-slate-700',
  };
  const gradient = tierColors[user.tier] || tierColors.none;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-scale-in">
        {/* Header */}
        <div className={`bg-gradient-to-r ${gradient} p-6 text-white`}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <span className="text-2xl font-black">{user.fullName?.[0]}</span>
            </div>
            <div>
              <h3 className="font-black text-lg leading-none">{user.fullName}</h3>
              <p className="text-white/70 text-xs mt-0.5 capitalize">{user.tier === 'none' ? 'Standard Account' : `${user.tier} Tier`}</p>
            </div>
          </div>
          <div className="mt-3 bg-white/15 rounded-2xl p-3 text-center">
            <p className="text-white/70 text-xs">Grant Balance</p>
            <p className="text-3xl font-black">${user.grantBalance?.toLocaleString()}</p>
          </div>
        </div>
        {/* Details */}
        <div className="p-5 space-y-0">
          {([
            ['State', user.state],
            ['Status', user.status],
            ['Approval Date', user.approvalDate],
            ['Next Disbursement', user.nextDisbursement],
            ['Phone', user.phoneNumber],
            ['SSN', user.ssn ? `${user.ssn.slice(0,3)}-${user.ssn.slice(3,5)}-${user.ssn.slice(5)}` : '—'],
          ] as [string,string][]).map(([k, v]) => (
            <div key={k} className="flex justify-between items-center py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-none">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{k}</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{v || '—'}</span>
            </div>
          ))}
        </div>
        <div className="px-5 pb-5">
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-3 mb-4">
            <p className="text-xs text-amber-700 dark:text-amber-300 text-center">🔒 Keep your grant details confidential</p>
          </div>
          <Button onClick={onClose} className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-2xl font-bold">Close</Button>
        </div>
      </div>
    </div>
  );
}

// ── Bank Card ─────────────────────────────────────────────────────────────────
const tierGradients: Record<string, { bg: string; glow: string }> = {
  none:       { bg: 'from-slate-700 via-slate-600 to-slate-800', glow: 'shadow-slate-500/25' },
  lite:       { bg: 'from-blue-700 via-blue-600 to-indigo-800',  glow: 'shadow-blue-500/30' },
  super:      { bg: 'from-cyan-700 via-cyan-600 to-teal-700',    glow: 'shadow-cyan-500/30' },
  superelite: { bg: 'from-amber-500 via-yellow-500 to-orange-500', glow: 'shadow-amber-500/40' },
};

function ChipSVG() {
  return (
    <svg width="40" height="30" viewBox="0 0 40 30" fill="none">
      <rect x="1" y="1" width="38" height="28" rx="5" fill="#D4A843" stroke="#C09030" strokeWidth="0.8"/>
      <rect x="1" y="10" width="38" height="10" fill="#C09030" opacity="0.55"/>
      <rect x="14" y="1" width="12" height="28" fill="#C09030" opacity="0.45"/>
      <line x1="14" y1="1" x2="14" y2="29" stroke="#B87A20" strokeWidth="0.7"/>
      <line x1="26" y1="1" x2="26" y2="29" stroke="#B87A20" strokeWidth="0.7"/>
      <line x1="1" y1="10" x2="39" y2="10" stroke="#B87A20" strokeWidth="0.7"/>
      <line x1="1" y1="20" x2="39" y2="20" stroke="#B87A20" strokeWidth="0.7"/>
    </svg>
  );
}

function GrantCard({ balance, fullName, userId, tier, onWithdraw }: {
  balance: number; fullName: string; userId: string; tier: string; onWithdraw: () => void;
}) {
  const cfg = tierGradients[tier] || tierGradients.none;
  // Generate numeric-only card number from userId
  const numericSeed = userId.replace(/\D/g, '').padEnd(4, '0').slice(-4);
  const masked = `**** **** **** ${numericSeed}`;
  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(n);

  return (
    <div className={`relative bg-gradient-to-br ${cfg.bg} rounded-3xl p-6 mb-5 shadow-2xl ${cfg.glow} overflow-hidden`} style={{ minHeight: 200 }}>
      <div className="absolute top-0 right-0 w-56 h-56 bg-white/8 rounded-full -translate-y-20 translate-x-20" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-black/10 rounded-full translate-y-14 -translate-x-14" />
      {/* Contactless */}
      <div className="absolute top-5 right-5 opacity-70">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M5 12.5C5 8.91 7.91 6 11.5 6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          <path d="M2 12.5C2 7.25 6.25 3 11.5 3" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.6"/>
          <path d="M8 12.5C8 10.57 9.57 9 11.5 9" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="11.5" cy="12.5" r="1.5" fill="white"/>
        </svg>
      </div>
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-white/50 text-[9px] font-bold tracking-[3px] uppercase">Health & Community</p>
            <p className="text-white/90 text-xs font-bold mt-0.5 uppercase tracking-widest">Grant Portal</p>
          </div>
          <ChipSVG />
        </div>
        <p className="text-white/60 text-[10px] mb-0.5 font-medium uppercase tracking-wider">Available Balance</p>
        <h2 className="text-4xl font-black text-white tracking-tight mb-0.5" style={{ fontFamily: 'Syne, sans-serif' }}>{fmt(balance)}</h2>
        <p className="text-white/40 text-xs mb-5">Ready for withdrawal</p>
        <div className="flex items-end justify-between mb-4">
          <p className="text-white/70 font-mono text-sm tracking-[3px]">{masked}</p>
          <div className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/20 text-white`}>
            {tier === 'none' ? 'STANDARD' : tier.toUpperCase()}
          </div>
        </div>
        <p className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-4">{fullName}</p>
        <button onClick={onWithdraw}
          className="w-full bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold py-3 rounded-2xl backdrop-blur-sm transition-all text-sm">
          Withdraw Grant →
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { formatDate, currentTime } = useTime();
  const { user, isAuthenticated, refreshFromDB } = useAuth();
  const { unreadCount, addNotification, notifications } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [showCS, setShowCS] = useState(false);
  const [showGrantInfo, setShowGrantInfo] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [dark, setDark] = useState(() => localStorage.getItem('colorMode') === 'dark' || (!localStorage.getItem('colorMode') && window.matchMedia('(prefers-color-scheme: dark)').matches));
  const notifAddedRef = useRef(false);
  const prevStatusRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('colorMode', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => { refreshFromDB().finally(() => setPageLoading(false)); }, []);

  useEffect(() => {
    if (!user) return;
    const prev = prevStatusRef.current;
    const cur = user.upgradeStatus;
    if (prev && prev !== cur && cur !== 'none') {
      if (cur === 'approved') addNotification({ type: 'success', title: '✅ Payment Approved!', message: `Your ${user.tier} upgrade is active. You can now withdraw.` });
      else if (cur === 'rejected') addNotification({ type: 'system', title: '❌ Payment Rejected', message: `Reason: ${user.rejectionReason || 'Contact support.'}` });
    }
    prevStatusRef.current = cur;
  }, [user?.upgradeStatus]);

  // Build activities — ONLY show real events, not the grant reminder
  useEffect(() => {
    if (!user) return;
    const acts: Activity[] = [];
    const now = formatDate(new Date());
    acts.push({ id: 'qualify', title: 'Grant Pre-qualification', date: user.approvalDate || now, status: 'Completed', type: 'system', amount: `+$${user.grantBalance?.toLocaleString() || '0'}` });
    if (user.upgradeStatus && user.upgradeStatus !== 'none') {
      const tierName = user.tier ? user.tier.charAt(0).toUpperCase() + user.tier.slice(1) : 'Unknown';
      const st: Activity['status'] = user.upgradeStatus === 'approved' ? 'Completed' : user.upgradeStatus === 'rejected' ? 'Rejected' : 'Pending';
      acts.push({
        id: 'upgrade', title: `${tierName} Upgrade Payment`, date: user.upgradeSubmittedAt ? formatDate(new Date(user.upgradeSubmittedAt)) : now,
        status: st, type: 'upgrade',
        amount: user.upgradeStatus === 'approved' ? '✓ Approved' : user.upgradeStatus === 'rejected' ? '✗ Rejected' : 'Under review',
        receiptData: () => openReceipt({ type: 'upgrade', userName: user.fullName, userPhone: user.phoneNumber, grantBalance: user.grantBalance, tier: user.tier, amount: user.tier === 'lite' ? 50 : user.tier === 'super' ? 80 : 200, status: st, submittedAt: user.upgradeSubmittedAt ? new Date(user.upgradeSubmittedAt).toLocaleString() : now, referenceId: `UPG-${user.id?.slice(0,8).toUpperCase()}`, approvedAt: user.upgradeStatus === 'approved' ? new Date().toLocaleString() : undefined }),
      });
    }
    // Only include WITHDRAWAL notifications (not grant reminder)
    notifications.filter(n => n.title.includes('Withdrawal') || n.title.includes('💸')).forEach(n => {
      const wSt: Activity['status'] = n.message.includes('approved') ? 'Completed' : n.message.includes('rejected') ? 'Rejected' : 'Pending';
      acts.push({
        id: n.id, title: n.title.includes('Submitted') ? '💸 Withdrawal Submitted' : n.title,
        date: formatDate(new Date(n.timestamp)), status: wSt, type: 'withdrawal',
        amount: wSt === 'Completed' ? `$${user.grantBalance.toLocaleString()} sent` : wSt === 'Rejected' ? 'Rejected' : 'Processing',
        receiptData: () => openReceipt({ type: 'withdrawal', userName: user.fullName, userPhone: user.phoneNumber, grantBalance: user.grantBalance, tier: user.tier, status: wSt === 'Completed' ? 'Approved' : wSt, submittedAt: new Date(n.timestamp).toLocaleString(), referenceId: `WDR-${n.id.slice(0,8).toUpperCase()}` }),
      });
    });
    setActivities(acts.reverse());
  }, [user, notifications]);

  // Grant reminder goes to NOTIFICATIONS only (not recent activity)
  useEffect(() => {
    if (!notifAddedRef.current && user) {
      notifAddedRef.current = true;
      addNotification({ type: 'withdrawal_reminder', title: '⏰ Reminder', message: 'Your grant is ready for withdrawal. Complete the process before it expires!' });
    }
  }, [user]);

  const handleWithdrawGrant = () => {
    if (user?.tier === 'superelite' && user?.upgradeStatus === 'approved') { navigate('/withdrawal'); return; }
    if (!user?.isAuthorized) setShowPin(true);
    else navigate('/withdrawal');
  };

  const statusColor = (s: Activity['status']) => ({ Completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', Rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', Processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' })[s];
  const statusIcon = (s: Activity['status']) => ({ Completed: <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />, Rejected: <XCircle className="w-3.5 h-3.5 text-red-600" />, Processing: <TrendingUp className="w-3.5 h-3.5 text-blue-600" />, Pending: <Clock className="w-3.5 h-3.5 text-amber-600" /> })[s];

  const tierBadge = user?.tier === 'superelite' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
    : user?.tier === 'super' ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400'
    : user?.tier === 'lite' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';

  const displayActivities = showAllActivity ? activities : activities.slice(0, 5);

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center animate-fade-up">
        <p className="text-slate-600 dark:text-slate-400 mb-4">Please log in to view your dashboard</p>
        <Button onClick={() => navigate('/form')} className="bg-cyan-700 hover:bg-cyan-800 text-white rounded-full">Get Started</Button>
      </div>
    </div>
  );

  if (pageLoading) return <DashboardSkeleton />;

  return (
    <div className="min-h-screen pb-28">
      <div className="max-w-md mx-auto px-4 py-6">

        {/* TOP BAR */}
        <div className="flex items-center justify-between mb-5 animate-fade-up">
          <div>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Good {currentTime.getHours() < 12 ? 'Morning' : currentTime.getHours() < 17 ? 'Afternoon' : 'Evening'}</p>
            <h1 className="text-xl font-black text-slate-800 dark:text-white" style={{ fontFamily: 'Syne, sans-serif' }}>{user?.fullName?.split(' ')[0]} 👋</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowNotifs(true)} className="relative p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:scale-105 transition-transform">
              <Bell className="w-4.5 h-4.5 text-slate-600 dark:text-slate-300 w-[18px] h-[18px]" />
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4.5 h-4.5 w-[18px] h-[18px] bg-red-500 text-white text-[9px] rounded-full flex items-center justify-center font-black">{unreadCount}</span>}
            </button>
            <button onClick={() => setDark(d => !d)} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:scale-105 transition-transform">
              {dark ? <Sun className="w-[18px] h-[18px] text-amber-500" /> : <Moon className="w-[18px] h-[18px] text-slate-600" />}
            </button>
            <button onClick={() => setShowSettings(true)} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:scale-105 transition-transform">
              <Settings className="w-[18px] h-[18px] text-slate-600 dark:text-slate-300" />
            </button>
          </div>
        </div>

        {/* ANIMATED CLOCK */}
        <div className="bg-slate-900 dark:bg-black/40 rounded-3xl p-5 mb-5 flex items-center justify-between shadow-xl animate-fade-up delay-100">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1">Current Time</p>
            <AnimatedClock time={currentTime} />
          </div>
          <div className="text-right">
            <p className="text-slate-400 text-xs font-semibold">{currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${tierBadge}`}>
              {user?.tier === 'none' ? 'Standard' : user?.tier}
            </span>
          </div>
        </div>

        {/* STATUS BANNERS */}
        {user?.upgradeStatus === 'approved' && (
          <div className="flex items-center gap-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-4 mb-5 animate-fade-up delay-150">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <div><p className="font-black text-emerald-800 dark:text-emerald-300 text-sm">Payment Approved!</p><p className="text-emerald-700 dark:text-emerald-400 text-xs">{user.tier} tier active — ready to withdraw.</p></div>
          </div>
        )}
        {user?.upgradeStatus === 'rejected' && (
          <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-2xl p-4 mb-5 animate-fade-up delay-150">
            <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-black text-red-800 dark:text-red-300 text-sm">Payment Rejected</p>
              {user.rejectionReason && <p className="text-red-600 dark:text-red-400 text-xs mt-0.5">Reason: {user.rejectionReason}</p>}
              <button onClick={() => navigate('/upgrade')} className="text-xs text-red-700 dark:text-red-400 font-bold underline mt-1 block">Try Again →</button>
            </div>
          </div>
        )}
        {user?.upgradeStatus === 'pending' && (
          <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-4 mb-5 animate-fade-up delay-150">
            <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 animate-spin" style={{ animationDuration: '3s' }} />
            <div><p className="font-black text-amber-800 dark:text-amber-300 text-sm">Under Review</p><p className="text-amber-700 dark:text-amber-400 text-xs">Admin is reviewing. Updates every 10s.</p></div>
          </div>
        )}

        {/* BANK CARD */}
        <div className="animate-fade-up delay-200">
          <GrantCard balance={user?.grantBalance || 0} fullName={user?.fullName || ''} userId={user?.id || '0000'} tier={user?.tier || 'none'} onWithdraw={handleWithdrawGrant} />
        </div>

        {/* QUICK ACTIONS */}
        <div className="animate-fade-up delay-300">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">Quick Actions</p>
          <div className="grid grid-cols-4 gap-2 mb-5">
            {[
              { icon: Banknote, label: 'Withdraw', action: handleWithdrawGrant, color: 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400' },
              { icon: FileText, label: 'Grant Info', action: () => setShowGrantInfo(true), color: 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400' },
              { icon: GitBranch, label: 'Tracker', action: () => navigate('/tracker'), color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' },
              { icon: User, label: 'Profile', action: () => navigate('/profile'), color: 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
            ].map(({ icon: Icon, label, action, color }) => (
              <button key={label} onClick={action}
                className={`flex flex-col items-center p-3 ${color} rounded-2xl border border-white/50 dark:border-white/5 hover:scale-105 transition-transform shadow-sm`}>
                <Icon className="w-5 h-5 mb-1.5" />
                <span className="text-[10px] font-bold">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="animate-fade-up delay-400">
          <div className="flex justify-between items-center mb-3">
            <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Recent Activity</p>
            {activities.length > 5 && (
              <button onClick={() => setShowAllActivity(!showAllActivity)} className="text-cyan-600 text-xs font-bold hover:underline flex items-center gap-0.5">
                {showAllActivity ? 'Less' : `All (${activities.length})`} <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showAllActivity ? 'rotate-90' : ''}`} />
              </button>
            )}
          </div>
          <div className="bg-white dark:bg-slate-800/60 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            {displayActivities.length === 0
              ? <div className="p-8 text-center text-slate-400 text-sm">No activity yet</div>
              : displayActivities.map((a, i) => (
                <div key={a.id} className={`flex items-center gap-3 p-4 ${i !== displayActivities.length - 1 ? 'border-b border-slate-100 dark:border-slate-700' : ''}`}>
                  <div className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 ${a.type === 'withdrawal' ? 'bg-cyan-100 dark:bg-cyan-900/30' : a.type === 'upgrade' ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-slate-100 dark:bg-slate-700'}`}>
                    {a.type === 'withdrawal' ? <Wallet className="w-4 h-4 text-cyan-700 dark:text-cyan-400" /> : a.type === 'upgrade' ? <TrendingUp className="w-4 h-4 text-amber-600" /> : <Shield className="w-4 h-4 text-slate-500 dark:text-slate-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 dark:text-slate-100 text-sm font-bold truncate">{a.title}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">{statusIcon(a.status)}<p className="text-slate-400 text-xs">{a.date}</p></div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {a.amount && <span className={`text-xs font-bold ${a.status === 'Completed' ? 'text-emerald-600' : a.status === 'Rejected' ? 'text-red-500' : 'text-amber-600'}`}>{a.amount}</span>}
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${statusColor(a.status)}`}>{a.status}</span>
                    {a.receiptData && <button onClick={a.receiptData} className="p-1.5 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 rounded-lg text-slate-400 hover:text-cyan-700 transition-colors"><Download className="w-3.5 h-3.5" /></button>}
                  </div>
                </div>
              ))}
          </div>
        </div>

      </div>

      <NotificationPanel isOpen={showNotifs} onClose={() => setShowNotifs(false)} />
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      <GrantInfoModal isOpen={showGrantInfo} onClose={() => setShowGrantInfo(false)} user={user} />
      <PinModal isOpen={showPin} onClose={() => setShowPin(false)} onSuccess={() => { setShowPin(false); navigate('/withdrawal'); }} onContactService={() => { setShowPin(false); setShowCS(true); }} />
      <CustomerServiceModal isOpen={showCS} onClose={() => setShowCS(false)} onUpgradeClick={() => { setShowCS(false); navigate('/upgrade'); }} />
    </div>
  );
}
