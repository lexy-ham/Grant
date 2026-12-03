import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Loader2, AlertCircle, ArrowLeft, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTime } from '@/context/TimeContext';
import { useAuth } from '@/context/AuthContext';

// Pure countdown with seconds
function useCountdown(seconds: number) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (remaining <= 0) return;
    const t = setTimeout(() => setRemaining(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);
  return remaining;
}

// 24-hour countdown from when component mounts
function use24HourCountdown() {
  const [target] = useState(() => new Date(Date.now() + 24 * 3600 * 1000));
  const [diff, setDiff] = useState(24 * 3600);
  useEffect(() => {
    const iv = setInterval(() => {
      const d = Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000));
      setDiff(d);
    }, 1000);
    return () => clearInterval(iv);
  }, [target]);
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return { h, m, s };
}

const TimeBox = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center">
    <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center shadow-lg">
      <span className="text-2xl font-bold font-mono text-white">{String(value).padStart(2, '0')}</span>
    </div>
    <span className="text-xs text-slate-500 mt-1 font-medium">{label}</span>
  </div>
);

const PendingApproval: React.FC = () => {
  const navigate = useNavigate();
  const { formatDateTime, currentTime } = useTime();
  const { user } = useAuth();

  // Determine which tier was selected
  const tier = user?.tier ?? 'lite';
  const isSuperElite = tier === 'superelite';

  // For lite/super: 30s countdown then show "agents busy" message
  const countdown30 = useCountdown(30);
  const [showBusyMessage, setShowBusyMessage] = useState(false);
  useEffect(() => {
    if (!isSuperElite && countdown30 <= 0) setShowBusyMessage(true);
  }, [countdown30, isSuperElite]);

  // For superelite: 24h countdown
  const { h, m, s } = use24HourCountdown();

  const submittedAt = user?.upgradeSubmittedAt
    ? formatDateTime(new Date(user.upgradeSubmittedAt))
    : formatDateTime(currentTime);

  // ─── SUPERELITE VIEW ─────────────────────────────────────────────────────
  if (isSuperElite) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-8 page-bg">
        <div className="max-w-md w-full">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 text-center">
            <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Crown className="w-10 h-10 text-amber-600" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Payment Under Review</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Your payment is being reviewed by our admin team. You'll be notified once approved.</p>

            <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Loader2 className="w-4 h-4 text-cyan-600 animate-spin" />
                <span className="font-medium text-slate-700 dark:text-slate-200 text-sm">Processing</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Submitted: {submittedAt}</p>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 font-medium">Time remaining before grant expires:</p>
            <div className="flex items-center justify-center gap-3 mb-8">
              <TimeBox value={h} label="Hours" />
              <span className="text-2xl font-bold text-slate-400 mb-4">:</span>
              <TimeBox value={m} label="Minutes" />
              <span className="text-2xl font-bold text-slate-400 mb-4">:</span>
              <TimeBox value={s} label="Seconds" />
            </div>

            <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-left">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Important!</p>
                <p className="text-sm text-amber-700 mt-1">
                  Your withdrawal has been submitted and is expected to be received within <strong>24 hours</strong>.
                  If not received after 24 hours, your grant allocation may be forfeited. Contact support immediately.
                </p>
              </div>
            </div>

            <Button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-cyan-700 hover:bg-cyan-800 text-white py-4 rounded-full font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─── LITE / SUPER VIEW ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 page-bg">
      <div className="max-w-md w-full">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Payment Under Review</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Your payment is being reviewed by our admin team. You'll be notified once approved.</p>

          <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Loader2 className="w-4 h-4 text-cyan-600 animate-spin" />
              <span className="font-medium text-slate-700 dark:text-slate-200 text-sm">Processing</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Submitted: {submittedAt}</p>
          </div>

          {!showBusyMessage ? (
            <>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 font-medium">Time remaining before grant expires:</p>
              <div className="flex items-center justify-center gap-3 mb-8">
                <TimeBox value={countdown30} label="Seconds" />
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-4 text-left">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Important!</p>
                  <p className="text-sm text-red-700 mt-1">
                    All agents are busy and it can't be approved right now. Upgrade to SuperElite now for instant approval!
                  </p>
                </div>
              </div>
              <Button
                onClick={() => navigate('/upgrade')}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-full font-semibold"
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade to SuperElite
              </Button>
              <Button
                onClick={() => window.open('https://wa.me/19040403574', '_blank')}
                variant="outline"
                className="w-full py-4 rounded-full"
              >
                Contact Support
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PendingApproval;
