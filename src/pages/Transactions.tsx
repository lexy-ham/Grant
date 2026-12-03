import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Receipt, TrendingUp, Banknote, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTime } from '@/context/TimeContext';
import { openReceipt } from '@/lib/receipt';

export default function Transactions() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { formatDate } = useTime();

  const transactions = [
    {
      id: `TXN-${(user?.id || '00000000').slice(0,8).toUpperCase()}`,
      type: 'Grant Application', amount: 0,
      status: 'Completed', date: user?.approvalDate || formatDate(new Date()),
      color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400',
      icon: Shield,
      desc: 'Application approved · Balance loaded',
    },
    ...(user?.upgradeStatus && user.upgradeStatus !== 'none' ? [{
      id: `UPG-${(user.id || '').slice(0,8).toUpperCase()}`,
      type: `${user.tier?.charAt(0).toUpperCase()}${user.tier?.slice(1)} Tier Upgrade`,
      amount: user.tier === 'lite' ? -350 : user.tier === 'super' ? -500 : -800,
      status: user.upgradeStatus === 'approved' ? 'Completed' : user.upgradeStatus === 'rejected' ? 'Rejected' : 'Pending',
      date: user.upgradeSubmittedAt ? formatDate(new Date(user.upgradeSubmittedAt)) : formatDate(new Date()),
      color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
      icon: TrendingUp,
      desc: `${user.tier} processing fee`,
    }] : []),
  ];

  const totalIn = user?.grantBalance ?? 0;
  const totalOut = transactions.filter(t => t.amount < 0 && t.status === 'Completed').reduce((a, t) => a + Math.abs(t.amount), 0);

  return (
    <div className="min-h-screen pb-28 page-bg">
      <div className="max-w-md mx-auto px-4 pt-6">
        <div className="flex items-center gap-3 mb-6 animate-fade-up">
          <button onClick={() => navigate('/dashboard')} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Transactions</h1>
            <p className="text-xs text-slate-400 dark:text-slate-500">Your complete activity history</p>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 mb-5 animate-fade-up delay-100">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Grant Amount</p>
            <p className="text-xl font-black text-emerald-600">${totalIn.toLocaleString()}</p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Fees Paid</p>
            <p className="text-xl font-black text-red-500">${totalOut.toLocaleString()}</p>
          </div>
        </div>

        {/* Transaction list */}
        {transactions.length === 0 ? (
          <div className="text-center py-16 animate-fade-up">
            <Receipt className="w-14 h-14 text-slate-200 dark:text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 font-bold">No transactions yet</p>
            <p className="text-slate-400 text-sm mt-1">Your activity will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx, i) => {
              const Icon = tx.icon;
              return (
                <div key={tx.id} className={`bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 flex items-center gap-4 animate-fade-up`} style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${tx.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-slate-800 dark:text-slate-100 text-sm">{tx.type}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{tx.desc}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] font-mono text-slate-400">{tx.id}</p>
                      <span className="text-slate-200 dark:text-slate-700">·</span>
                      <p className="text-[10px] text-slate-400">{tx.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right">
                      <p className={`text-sm font-black ${tx.amount < 0 ? 'text-red-500' : tx.amount === 0 ? 'text-slate-400 dark:text-slate-500' : 'text-emerald-600'}`}>
                        {tx.amount === 0 ? '—' : tx.amount < 0 ? `-$${Math.abs(tx.amount).toLocaleString()}` : `+$${tx.amount.toLocaleString()}`}
                      </p>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${tx.status === 'Completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : tx.status === 'Rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'}`}>{tx.status}</span>
                    </div>
                    {tx.status === 'Completed' && (
                      <button onClick={() => openReceipt({ type: 'upgrade', userName: user?.fullName || '', grantBalance: user?.grantBalance || 0, tier: user?.tier, amount: user?.tier === 'lite' ? 350 : user?.tier === 'super' ? 500 : 800, status: tx.status, submittedAt: tx.date, referenceId: tx.id })}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl text-slate-400 hover:text-cyan-600 transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
