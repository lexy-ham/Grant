import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit3, Check, Download, LogOut, Shield, Phone, Mail, MapPin, Calendar, CreditCard, Star, Zap, Crown, AlertCircle, Camera } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const tierConfig: Record<string, { label: string; icon: typeof Star; gradient: string; badge: string }> = {
  none:       { label: 'Standard', icon: Star,  gradient: 'from-slate-600 to-slate-800',    badge: 'bg-slate-100 text-slate-600' },
  lite:       { label: 'Lite',     icon: Star,  gradient: 'from-blue-600 to-indigo-800',    badge: 'bg-blue-100 text-blue-700' },
  super:      { label: 'Super',    icon: Zap,   gradient: 'from-cyan-600 to-teal-700',      badge: 'bg-cyan-100 text-cyan-700' },
  superelite: { label: 'SuperElite', icon: Crown, gradient: 'from-amber-500 to-orange-600', badge: 'bg-amber-100 text-amber-700' },
};

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: user?.fullName || '', phoneNumber: user?.phoneNumber || '', address: user?.address || '', email: user?.email || '' });
  const [saved, setSaved] = useState(false);
  const [avatarColor] = useState(() => {
    const colors = ['from-pink-500 to-rose-500', 'from-violet-500 to-purple-600', 'from-cyan-500 to-teal-600', 'from-amber-500 to-orange-500', 'from-emerald-500 to-green-600'];
    return colors[Math.floor(Math.random() * colors.length)];
  });

  const tier = (user?.tier || 'none') as keyof typeof tierConfig;
  const cfg = tierConfig[tier];
  const TierIcon = cfg.icon;

  const handleSave = () => {
    updateUser({ fullName: form.fullName, phoneNumber: form.phoneNumber, address: form.address });
    setEditing(false); setSaved(true); setTimeout(() => setSaved(false), 3000);
  };

  const handleDownload = () => {
    const data = { name: user?.fullName, email: user?.email, phone: user?.phoneNumber, address: user?.address, state: user?.state, ssn: user?.ssn ? `${user.ssn.slice(0,3)}-${user.ssn.slice(3,5)}-${user.ssn.slice(5)}` : '—', grantBalance: user?.grantBalance, tier: user?.tier, status: user?.status, approvalDate: user?.approvalDate, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'my-grant-profile.json'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pb-28 page-bg">
      <div className="max-w-md mx-auto px-4 pt-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 animate-fade-up">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
            <h1 className="text-xl font-black text-slate-800 dark:text-white" style={{ fontFamily: 'Syne, sans-serif' }}>My Profile</h1>
          </div>
          {saved && <span className="flex items-center gap-1 text-xs text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-full"><Check className="w-3.5 h-3.5" />Saved!</span>}
        </div>

        {/* Hero card */}
        <div className={`bg-gradient-to-br ${cfg.gradient} rounded-3xl overflow-hidden shadow-2xl mb-5 animate-fade-up delay-100`}>
          <div className="p-6 pb-4">
            <div className="flex items-start justify-between mb-4">
              <div className="relative">
                <div className={`w-20 h-20 bg-gradient-to-br ${avatarColor} rounded-3xl flex items-center justify-center shadow-xl border-4 border-white/30`}>
                  <span className="text-white text-3xl font-black" style={{ fontFamily: 'Syne, sans-serif' }}>{user?.fullName?.[0] || '?'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/20 rounded-2xl px-3 py-1.5">
                <TierIcon className="w-4 h-4 text-white" />
                <span className="text-white text-xs font-black uppercase tracking-wide">{cfg.label}</span>
              </div>
            </div>
            <h2 className="text-2xl font-black text-white mb-0.5" style={{ fontFamily: 'Syne, sans-serif' }}>{user?.fullName || 'Applicant'}</h2>
            <p className="text-white/60 text-sm">{user?.phoneNumber || '—'}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm px-6 py-4 grid grid-cols-3 gap-4 text-center">
            <div><p className="text-white/50 text-[10px] uppercase tracking-wide">Balance</p><p className="text-white font-black text-sm">${user?.grantBalance?.toLocaleString() || '0'}</p></div>
            <div><p className="text-white/50 text-[10px] uppercase tracking-wide">Status</p><p className="text-white font-black text-sm">{user?.status || '—'}</p></div>
            <div><p className="text-white/50 text-[10px] uppercase tracking-wide">Since</p><p className="text-white font-black text-sm">{user?.approvalDate?.split(',')[0] || '—'}</p></div>
          </div>
        </div>

        {/* Editable fields */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 mb-4 animate-fade-up delay-200">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Personal Info</p>
            <button onClick={() => editing ? handleSave() : setEditing(true)}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors ${editing ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
              {editing ? <><Check className="w-3.5 h-3.5" />Save</> : <><Edit3 className="w-3.5 h-3.5" />Edit</>}
            </button>
          </div>
          <div className="space-y-4">
            {[{ key: 'fullName', label: 'Full Name', icon: Star }, { key: 'phoneNumber', label: 'Phone', icon: Phone }, { key: 'address', label: 'Address', icon: MapPin }, { key: 'email', label: 'Email', icon: Mail }].map(f => (
              <div key={f.key} className="flex items-center gap-3">
                <div className="w-9 h-9 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">{f.label}</p>
                  {editing
                    ? <input value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="w-full text-sm font-semibold text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 outline-none focus:border-cyan-500 mt-0.5" />
                    : <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{(user as any)?.[f.key] || '—'}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Read-only details */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 mb-4 animate-fade-up delay-300">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">Account Details</p>
          <div className="space-y-0">
            {[
              { label: 'SSN', value: user?.ssn ? `${user.ssn.slice(0,3)}-${user.ssn.slice(3,5)}-${user.ssn.slice(5)}` : '—', mono: true },
              { label: 'State', value: user?.state || '—' },
              { label: 'Grant Balance', value: `$${user?.grantBalance?.toLocaleString() || '0'}`, green: true },
              { label: 'Account Tier', value: cfg.label },
              { label: 'Upgrade Status', value: user?.upgradeStatus || 'none' },
              { label: 'Approval Date', value: user?.approvalDate || '—' },
              { label: 'Next Disbursement', value: user?.nextDisbursement || '—' },
            ].map(f => (
              <div key={f.label} className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-slate-700 last:border-none">
                <span className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wide font-semibold">{f.label}</span>
                <span className={`text-sm font-bold ${f.green ? 'text-emerald-600' : 'text-slate-800 dark:text-slate-100'} ${f.mono ? 'font-mono' : ''}`}>{f.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 animate-fade-up delay-400">
          <button onClick={handleDownload} className="w-full flex items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-cyan-200 dark:hover:border-cyan-700 transition-colors">
            <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900/30 rounded-2xl flex items-center justify-center"><Download className="w-5 h-5 text-cyan-700 dark:text-cyan-400" /></div>
            <div><p className="font-bold text-slate-800 dark:text-white text-sm">Download My Data</p><p className="text-xs text-slate-400">Export profile as JSON</p></div>
          </button>
          <button onClick={() => { if (confirm('Log out?')) { logout(); navigate('/'); } }} className="w-full flex items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-700 transition-colors">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center"><LogOut className="w-5 h-5 text-red-500" /></div>
            <div><p className="font-bold text-red-600 text-sm">Log Out</p><p className="text-xs text-slate-400">Clear session</p></div>
          </button>
          <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-300">To delete your account, email <strong>grant@gmail.com</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
}
