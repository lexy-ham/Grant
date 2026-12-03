import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, AlertCircle, MessageCircle, Crown, ArrowLeft, Download, CheckCircle } from 'lucide-react';
import { useTime } from '@/context/TimeContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/context/NotificationContext';
import { openReceipt } from '@/lib/receipt';

const PROCESS_STEPS = [
  { msg: 'Connecting to grant servers...', icon: '🔗' },
  { msg: 'Verifying account credentials...', icon: '🔐' },
  { msg: 'Checking available balance...', icon: '💰' },
  { msg: 'Validating withdrawal method...', icon: '🏦' },
  { msg: 'Initiating secure transfer...', icon: '🚀' },
];

export default function ProcessingScreen() {
  const navigate = useNavigate();
  const { method } = useParams<{ method: string }>();
  const { formatDateTime, formatTime, currentTime } = useTime();
  const { user, updateUser } = useAuth();
  const { addNotification } = useNotifications();
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'processing' | 'busy'>('processing');
  const [activeStep, setActiveStep] = useState(0);
  const [receiptTime] = useState(new Date());
  const [refId] = useState(() => {
    const chars = '0123456789ABCDEF';
    return 'TXN-' + Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  });
  const deductedRef = useRef(false);
  const [withdrawnAmount] = useState(() => user?.grantBalance ?? 0);
  const methodName = method ? method.charAt(0).toUpperCase() + method.slice(1) : 'Withdrawal';
  const isSuperEliteApproved = user?.tier === 'superelite' && user?.upgradeStatus === 'approved';

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 99) { clearInterval(interval); setStatus('busy'); return 99; }
        const next = Math.min(prev + Math.random() * 3.5, 99);
        setActiveStep(Math.min(Math.floor(next / 20), PROCESS_STEPS.length - 1));
        return next;
      });
    }, 280);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (status === 'busy' && isSuperEliteApproved && !deductedRef.current) {
      deductedRef.current = true;
      updateUser({ grantBalance: 0 });
      addNotification({ type: 'success', title: '💸 Withdrawal Submitted', message: `$${withdrawnAmount.toLocaleString()} via ${methodName} — processing within 24 hours.` });
    }
  }, [status, isSuperEliteApproved]);

  useEffect(() => {
    addNotification({ type: 'success', title: '🎉 Withdrawal Submitted!', message: `${methodName} withdrawal submitted. Funds expected within 24 hours.` });
  }, []);

  const handleDownloadReceipt = () => openReceipt({
    type: 'withdrawal', userName: user?.fullName ?? '', userPhone: user?.phoneNumber,
    grantBalance: withdrawnAmount, withdrawnAmount, tier: user?.tier,
    paymentMethod: method ?? undefined, status: isSuperEliteApproved ? 'Approved' : 'Pending',
    submittedAt: formatDateTime(receiptTime), referenceId: refId,
    approvedAt: isSuperEliteApproved ? formatDateTime(new Date()) : undefined,
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 page-bg">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden">

          {/* PROCESSING */}
          {status === 'processing' && (
            <div className="p-8">
              {/* Animated spinner */}
              <div className="relative w-28 h-28 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-700" />
                <div className="absolute inset-0 rounded-full border-4 border-t-cyan-500 border-r-teal-500 border-b-transparent border-l-transparent animate-spin" />
                <div className="absolute inset-3 rounded-full border-2 border-dashed border-cyan-300/40 animate-spin" style={{ animationDuration: '3s', animationDirection: 'reverse' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl animate-pulse">{PROCESS_STEPS[activeStep]?.icon}</span>
                </div>
              </div>

              <h2 className="text-2xl font-black text-slate-800 dark:text-white text-center mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>Processing {methodName}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm text-center mb-6">Please keep this page open</p>

              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Progress</span>
                  <span className="font-black text-cyan-600">{Math.floor(progress)}%</span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-300 relative overflow-hidden"
                    style={{ width: `${Math.min(progress, 99)}%`, background: 'linear-gradient(90deg, #0e7490, #0891b2, #06b6d4)' }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                  </div>
                </div>
              </div>

              {/* Congratulations box */}
              {progress > 15 && (
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-4 mb-5 animate-scale-in">
                  <p className="text-center text-2xl mb-2">🎉🎉🎉</p>
                  <p className="font-black text-emerald-800 dark:text-emerald-300 text-center text-base mb-1">Congratulations!</p>
                  <p className="text-emerald-700 dark:text-emerald-400 text-xs text-center leading-relaxed">
                    Your withdrawal request has been received! Grant funds expected in your preferred account within <strong>24 hours</strong> of admin approval. You've earned it! 💚
                  </p>
                </div>
              )}

              {/* Live process steps */}
              <div className="bg-slate-900 dark:bg-black/40 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-slate-300 text-xs font-semibold font-mono">{formatTime(currentTime)}</span>
                </div>
                {PROCESS_STEPS.map((step, i) => (
                  <div key={i} className={`flex items-center gap-3 transition-all duration-500 ${i <= activeStep ? 'opacity-100' : 'opacity-25'}`}>
                    {i < activeStep
                      ? <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      : i === activeStep
                      ? <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                      : <div className="w-4 h-4 border border-slate-600 rounded-full flex-shrink-0" />}
                    <span className={`text-sm font-mono ${i <= activeStep ? 'text-slate-200' : 'text-slate-500'}`}>{step.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMPLETE */}
          {status === 'busy' && (
            <>
              {isSuperEliteApproved ? (
                // SuperElite: Full congratulations
                <div className="p-8">
                  <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-xl animate-scale-in">
                    <span className="text-5xl">🎉</span>
                  </div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white text-center mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>Congratulations!</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm text-center mb-5">{user?.fullName}</p>

                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-5 mb-5">
                    <p className="text-emerald-800 dark:text-emerald-200 text-sm text-center leading-relaxed mb-3">
                      Your withdrawal request has been received! Your grant funds are expected to arrive in your preferred account within <strong>24 hours</strong> of admin approval. Sit back and relax — you've earned it! 💚
                    </p>
                    <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      Transfer processing now
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-4 mb-5 space-y-2.5">
                    {[['Recipient', user?.fullName], ['Method', methodName], ['Amount Withdrawn', `$${withdrawnAmount.toLocaleString()}`], ['Remaining Balance', '$0'], ['Account Tier', 'SuperElite ⭐'], ['Expected Arrival', 'Within 24 hours'], ['Reference', refId]].map(([k,v]) => (
                      <div key={k} className="flex justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">{k}</span>
                        <span className={`font-bold dark:text-slate-200 ${k === 'Amount Withdrawn' ? 'text-emerald-600' : k === 'Reference' ? 'font-mono text-xs text-slate-500' : 'text-slate-800'}`}>{v}</span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <button onClick={handleDownloadReceipt} className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-2xl text-sm transition-colors">🖼️ Save Image</button>
                    <button onClick={handleDownloadReceipt} className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-2xl text-sm transition-colors">📄 Save PDF</button>
                  </div>
                  <p className="text-xs text-slate-400 text-center mb-4">Opens receipt — choose format inside</p>
                  <Button onClick={() => navigate('/dashboard')} variant="outline" className="w-full py-4 rounded-2xl dark:border-slate-600 dark:text-slate-300">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                  </Button>
                </div>
              ) : (
                // Non-SuperElite: upgrade prompt
                <div className="p-8 text-center">
                  <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
                    <AlertCircle className="w-10 h-10 text-amber-600" />
                  </div>
                  <h2 className="text-xl font-black text-slate-800 dark:text-white mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>All Agents Are Busy</h2>
                  <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-4 mb-6 text-left">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-800 dark:text-amber-200">All agents are busy and it can't be approved right now. <strong>Upgrade to SuperElite for instant approval!</strong></p>
                  </div>
                  <div className="space-y-3">
                    <Button onClick={() => navigate('/upgrade')} className="w-full bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-2xl font-black">
                      <Crown className="w-4 h-4 mr-2" /> Upgrade to SuperElite
                    </Button>
                    <Button onClick={() => window.open('https://wa.me/19040403574', '_blank')} variant="outline" className="w-full py-4 rounded-2xl dark:border-slate-600 dark:text-slate-300">
                      <MessageCircle className="w-4 h-4 mr-2" /> Contact Support
                    </Button>
                    <Button onClick={() => navigate('/dashboard')} variant="outline" className="w-full py-3 rounded-2xl text-slate-500 dark:border-slate-600">
                      <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                    </Button>
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-700 mt-5 pt-4">
                    <button onClick={handleDownloadReceipt} className="flex items-center justify-center gap-2 text-sm text-cyan-700 dark:text-cyan-400 hover:underline mx-auto">
                      <Download className="w-4 h-4" /> Download Pending Receipt
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
