import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Clock, ChevronRight, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const STEPS = [
  { id: 1, title: 'Application Submitted', desc: 'Grant application received and logged.', icon: '📋' },
  { id: 2, title: 'Identity Verification', desc: 'Verifying identity and personal information.', icon: '🔍' },
  { id: 3, title: 'Eligibility Approved', desc: 'Eligibility confirmed, grant amount calculated.', icon: '✅' },
  { id: 4, title: 'Upgrade Required', desc: 'Select an account tier to proceed with disbursement.', icon: '⬆️', action: { label: 'Select Upgrade Tier', path: '/upgrade' } },
  { id: 5, title: 'Payment Submitted', desc: 'Upgrade payment submitted and under review.', icon: '💳' },
  { id: 6, title: 'Payment Verified', desc: 'Payment verified by admin team.', icon: '🎉' },
  { id: 7, title: 'Grant Released', desc: 'Grant funds released. Ready for withdrawal.', icon: '💰' },
  { id: 8, title: 'Withdrawal Requested', desc: 'Withdrawal request submitted and processing.', icon: '📤' },
  { id: 9, title: 'Withdrawal Processed', desc: 'Funds transferred to your account.', icon: '🏦' },
];

export default function Tracker() {
  const navigate = useNavigate();
  const { user, refreshFromDB } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const getCurrentStep = () => {
    if (!user) return 1;
    if (user.grant_tracker_step && user.grant_tracker_step > 0) return user.grant_tracker_step;
    if (user.upgradeStatus === 'approved' && user.queueEnteredAt) return 7;
    if (user.upgradeStatus === 'approved') return 6;
    if (user.upgradeStatus === 'pending') return 5;
    if (user.tier && user.tier !== 'none') return 4;
    if (user.status === 'Qualified') return 3;
    return 2;
  };

  const currentStep = getCurrentStep();

  const doRefresh = async () => {
    setRefreshing(true);
    await refreshFromDB();
    setLastRefreshed(new Date());
    setRefreshing(false);
  };

  useEffect(() => {
    doRefresh();
    const iv = setInterval(doRefresh, 15000);
    return () => clearInterval(iv);
  }, []);

  const pct = Math.round(((currentStep - 1) / (STEPS.length - 1)) * 100);

  return (
    <div className="min-h-screen pb-28 page-bg">
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6 animate-fade-up">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
            <div>
              <h1 className="text-xl font-black text-slate-800 dark:text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Grant Tracker</h1>
              <p className="text-xs text-slate-400">Auto-refreshes every 15 seconds</p>
            </div>
          </div>
          <button onClick={doRefresh} className={`p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 ${refreshing ? 'text-cyan-600' : 'text-slate-400'}`}>
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Progress card */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-5 mb-5 animate-fade-up delay-100">
          <div className="flex justify-between text-xs mb-3">
            <span className="text-slate-400 font-semibold">Step {currentStep} of {STEPS.length}</span>
            <span className="text-cyan-400 font-black">{pct}% Complete</span>
          </div>
          <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-3">
            <div className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full transition-all duration-1000" style={{ width: `${pct}%` }}>
              <div className="h-full w-full opacity-60 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
          </div>
          <p className="text-white font-black text-sm">{STEPS[currentStep - 1]?.title}</p>
          <p className="text-slate-400 text-xs mt-0.5">{STEPS[currentStep - 1]?.desc}</p>
          <p className="text-slate-500 text-[10px] mt-2">Last updated: {lastRefreshed.toLocaleTimeString()}</p>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {STEPS.map((step, idx) => {
            const done = step.id < currentStep;
            const active = step.id === currentStep;
            const pending = step.id > currentStep;
            return (
              <div key={step.id} className={`relative animate-fade-up`} style={{ animationDelay: `${0.15 + idx * 0.05}s` }}>
                {idx < STEPS.length - 1 && (
                  <div className={`absolute left-[22px] top-14 w-0.5 h-4 z-0 ${done ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
                )}
                <div className={`bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border-l-4 flex items-start gap-4 ${done ? 'border-emerald-400' : active ? 'border-cyan-500 shadow-cyan-100/50 dark:shadow-cyan-900/20 shadow-md' : 'border-slate-200 dark:border-slate-700'}`}>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 text-lg ${done ? 'bg-emerald-100 dark:bg-emerald-900/30' : active ? 'bg-cyan-100 dark:bg-cyan-900/30' : 'bg-slate-100 dark:bg-slate-700'} ${active ? 'animate-pulse' : ''}`}>
                    {step.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`font-black text-sm ${done ? 'text-emerald-700 dark:text-emerald-400' : active ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>{step.title}</h3>
                      {done && <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-black flex-shrink-0">Done ✓</span>}
                      {active && <span className="text-[10px] bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 px-2 py-0.5 rounded-full font-black animate-pulse flex-shrink-0">Active</span>}
                    </div>
                    <p className={`text-xs mt-0.5 leading-relaxed ${pending ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}`}>{step.desc}</p>
                    {active && step.action && (
                      <button onClick={() => navigate(step.action!.path)}
                        className="mt-2 flex items-center gap-1 text-xs font-black text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/20 hover:bg-cyan-100 px-3 py-1.5 rounded-xl transition-colors">
                        {step.action.label} <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
