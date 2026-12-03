import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Clock, Loader2, Download } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTime } from '@/context/TimeContext';
import { openReceipt } from '@/lib/receipt';

const STEPS = [
  { id: 1, title: 'Request Submitted', desc: 'Your withdrawal request has been received.' },
  { id: 2, title: 'Under Admin Review', desc: 'Our team is reviewing your withdrawal request.' },
  { id: 3, title: 'Payment Approved', desc: 'Your withdrawal has been approved and is being processed.' },
  { id: 4, title: 'Funds Processing', desc: 'Funds are being transferred to your account.' },
  { id: 5, title: 'Funds Sent', desc: 'Transfer complete. Check your account.' },
];

export default function WithdrawalStatus() {
  const navigate = useNavigate();
  const { user, refreshFromDB } = useAuth();
  const { formatDateTime } = useTime();
  const currentStep = user?.withdrawal_step ?? 1;

  useEffect(() => {
    refreshFromDB();
    const iv = setInterval(refreshFromDB, 10000);
    return () => clearInterval(iv);
  }, []);

  const handleReceipt = () => openReceipt({
    type: 'withdrawal', userName: user?.fullName ?? '',
    grantBalance: user?.grantBalance ?? 0, tier: user?.tier,
    status: currentStep >= 5 ? 'Completed' : currentStep >= 3 ? 'Approved' : 'Pending',
    submittedAt: formatDateTime(new Date()),
    referenceId: `WDR-${(user?.id ?? Date.now().toString()).slice(0,8).toUpperCase()}`,
  });

  return (
    <div className="min-h-screen px-4 py-6 page-bg pb-28">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-white/50 rounded-full">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white">Withdrawal Status</h1>
            <p className="text-xs text-slate-500">Updates every 10 seconds automatically</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700 p-4 mb-5">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>Progress</span><span>Step {currentStep} of {STEPS.length}</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyan-600 to-teal-500 rounded-full transition-all duration-700"
              style={{ width: `${((currentStep-1)/(STEPS.length-1))*100}%` }} />
          </div>
        </div>

        <div className="space-y-3 mb-5">
          {STEPS.map((step, idx) => {
            const done = step.id < currentStep;
            const active = step.id === currentStep;
            return (
              <div key={step.id} className="relative">
                {idx < STEPS.length-1 && <div className={`absolute left-[22px] top-12 w-0.5 h-4 ${done ? 'bg-green-400' : 'bg-slate-200'}`} />}
                <div className={`bg-white rounded-2xl p-4 shadow-sm border-l-4 flex items-start gap-4 ${done ? 'border-green-400' : active ? 'border-cyan-500' : 'border-slate-200'}`}>
                  <div className="flex-shrink-0 mt-0.5">
                    {done && <CheckCircle className="w-7 h-7 text-green-500" />}
                    {active && <Loader2 className="w-7 h-7 text-cyan-600 animate-spin" />}
                    {!done && !active && <div className="w-7 h-7 border-2 border-slate-200 rounded-full flex items-center justify-center"><span className="text-xs text-slate-300 font-bold">{step.id}</span></div>}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-bold text-sm ${done ? 'text-green-700' : active ? 'text-slate-800' : 'text-slate-300'}`}>{step.title}</h3>
                      {done && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Done</span>}
                      {active && <span className="text-xs bg-cyan-100 text-cyan-700 px-2 py-0.5 rounded-full font-bold animate-pulse">In Progress</span>}
                    </div>
                    <p className={`text-xs mt-1 ${!done && !active ? 'text-slate-300' : 'text-slate-500'}`}>{step.desc}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {currentStep >= 3 && (
          <button onClick={handleReceipt} className="w-full flex items-center justify-center gap-2 bg-cyan-700 hover:bg-cyan-800 text-white font-bold py-3 rounded-full transition-colors">
            <Download className="w-4 h-4" /> Download Withdrawal Receipt
          </button>
        )}
      </div>
    </div>
  );
}
