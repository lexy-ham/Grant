import React, { useState } from 'react';
import { X, Globe, Clock, User, Bell, Shield, Moon, Sun, Monitor, Check } from 'lucide-react';
import { useTime } from '@/context/TimeContext';
import { useAuth } from '@/context/AuthContext';

const TIMEZONES = ['UTC','America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Phoenix','Europe/London','Europe/Paris','Asia/Tokyo','Asia/Dubai','Asia/Mumbai','Australia/Sydney'];

interface Props { isOpen: boolean; onClose: () => void; }

export default function SettingsModal({ isOpen, onClose }: Props) {
  const { timezone, setTimezone, formatDateTime, currentTime } = useTime();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'appearance' | 'account' | 'notifications' | 'security'>('appearance');

  const [colorMode, setColorModeState] = useState<'light' | 'dark' | 'system'>(() => {
    const stored = localStorage.getItem('colorMode');
    if (stored === 'dark') return 'dark';
    if (stored === 'light') return 'light';
    return 'system';
  });

  const applyColorMode = (mode: 'light' | 'dark' | 'system') => {
    setColorModeState(mode);
    if (mode === 'system') {
      localStorage.removeItem('colorMode');
      const sys = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', sys);
    } else {
      localStorage.setItem('colorMode', mode);
      document.documentElement.classList.toggle('dark', mode === 'dark');
    }
  };

  if (!isOpen) return null;

  const TABS = [
    { id: 'appearance', label: 'Appearance', icon: Moon },
    { id: 'account', label: 'Account', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden max-h-[85vh] flex flex-col animate-scale-in">

        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-5 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="font-black text-white text-lg" style={{ fontFamily: 'Syne, sans-serif' }}>Settings</h2>
            <p className="text-slate-400 text-xs">{formatDateTime(currentTime)}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors"><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-black uppercase tracking-wide transition-colors ${activeTab === tab.id ? 'text-cyan-600 border-b-2 border-cyan-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}>
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* APPEARANCE */}
          {activeTab === 'appearance' && (
            <>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Color Mode</p>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'system', label: 'System', icon: Monitor },
                  ] as const).map(m => (
                    <button key={m.id} onClick={() => applyColorMode(m.id)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${colorMode === m.id ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'}`}>
                      <m.icon className={`w-5 h-5 ${colorMode === m.id ? 'text-cyan-600' : 'text-slate-400'}`} />
                      <span className={`text-xs font-bold ${colorMode === m.id ? 'text-cyan-700 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`}>{m.label}</span>
                      {colorMode === m.id && <Check className="w-3.5 h-3.5 text-cyan-600" />}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 mt-2 text-center">System mode follows your device's preference automatically</p>
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Timezone</p>
                <select value={timezone} onChange={e => setTimezone(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-cyan-500 dark:text-white">
                  {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                </select>
              </div>
            </>
          )}

          {/* ACCOUNT */}
          {activeTab === 'account' && user && (
            <div className="space-y-3">
              {[
                ['Full Name', user.fullName],
                ['Phone', user.phoneNumber || '—'],
                ['State', user.state || '—'],
                ['SSN', user.ssn ? `${user.ssn.slice(0,3)}-${user.ssn.slice(3,5)}-${user.ssn.slice(5)}` : '—'],
                ['Account Tier', user.tier ? user.tier.charAt(0).toUpperCase() + user.tier.slice(1) : 'Standard'],
                ['Status', user.status || '—'],
                ['Grant Balance', `$${user.grantBalance?.toLocaleString() || '0'}`],
                ['Approval Date', user.approvalDate || '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-slate-800 last:border-none">
                  <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">{k}</span>
                  <span className={`text-sm font-bold dark:text-slate-200 ${k === 'SSN' ? 'font-mono text-xs' : ''} ${k === 'Grant Balance' ? 'text-emerald-600' : 'text-slate-800'}`}>{v}</span>
                </div>
              ))}
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-3">
              {[
                { label: 'Payment Approved/Rejected', desc: 'Instant alerts when admin reviews your payment', defaultOn: true },
                { label: 'Withdrawal Updates', desc: 'Notifications about your withdrawal status', defaultOn: true },
                { label: 'Grant Reminders', desc: 'Reminders to complete your withdrawal', defaultOn: true },
                { label: 'Promotional Alerts', desc: 'Special offers and program updates', defaultOn: false },
              ].map((item, i) => {
                const [on, setOn] = useState(item.defaultOn);
                return (
                  <div key={i} className="flex items-start justify-between py-3 border-b border-slate-100 dark:border-slate-800 last:border-none">
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.label}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                    <button onClick={() => setOn(!on)} className={`w-11 h-6 rounded-full transition-colors flex-shrink-0 ml-4 relative ${on ? 'bg-cyan-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
                      <div className={`w-4.5 h-4.5 w-[18px] h-[18px] bg-white rounded-full absolute top-0.5 transition-all ${on ? 'left-[23px]' : 'left-0.5'} shadow`} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-2xl p-4">
                <Shield className="w-8 h-8 text-blue-600 mb-2" />
                <p className="font-black text-blue-800 dark:text-blue-200 text-sm">Your Account is Secured</p>
                <p className="text-blue-600 dark:text-blue-300 text-xs mt-1 leading-relaxed">AES-256 encryption · PIN authorization · Session timeout · IP logging</p>
              </div>
              {[
                { label: 'PIN Authorization', desc: 'Required for all withdrawals', value: 'Active', green: true },
                { label: 'Session Timeout', desc: 'Auto-logout after 15 min inactivity', value: '15 min', green: false },
                { label: 'IP Logging', desc: 'Activity tracking for security', value: 'Enabled', green: true },
                { label: 'SSN Encryption', desc: 'Your SSN stored as encrypted hash', value: 'AES-256', green: true },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-slate-800 last:border-none">
                  <div><p className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.label}</p><p className="text-xs text-slate-400">{item.desc}</p></div>
                  <span className={`text-xs font-black px-2.5 py-1 rounded-xl ${item.green ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex-shrink-0">
          <button onClick={onClose} className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-black py-3 rounded-2xl text-sm">Done</button>
        </div>
      </div>
    </div>
  );
}
