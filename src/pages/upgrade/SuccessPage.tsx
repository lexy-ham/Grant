import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Download, Home, FileText, ArrowRight, Crown, Zap, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTime } from '@/context/TimeContext';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { openReceipt } from '@/lib/receipt';
import { openAwardLetter } from '@/lib/awardLetter';

function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const particles = Array.from({ length: 150 }, () => ({
      x: Math.random() * canvas.width, y: -20,
      w: Math.random() * 14 + 4, h: Math.random() * 7 + 2,
      r: Math.random() * Math.PI * 2, dr: (Math.random() - 0.5) * 0.25,
      vx: (Math.random() - 0.5) * 5, vy: Math.random() * 3.5 + 1.5,
      color: ['#06b6d4','#f59e0b','#10b981','#8b5cf6','#f43f5e','#3b82f6','#fbbf24'][Math.floor(Math.random()*7)],
    }));
    let alive = true;
    const draw = () => {
      if (!alive) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx.restore();
        p.x += p.vx; p.y += p.vy; p.r += p.dr; p.vy += 0.04;
      });
      if (particles.some(p => p.y < canvas.height + 50)) requestAnimationFrame(draw);
    };
    draw();
    return () => { alive = false; };
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 z-30 pointer-events-none" />;
}

const tierConfig = {
  none:       { icon: Star,  gradient: 'from-slate-600 to-slate-800',    badge: 'bg-slate-100 text-slate-600', label: 'Standard' },
  lite:       { icon: Star,  gradient: 'from-blue-600 to-indigo-700',     badge: 'bg-blue-100 text-blue-700',   label: 'Lite' },
  super:      { icon: Zap,   gradient: 'from-cyan-600 to-teal-700',       badge: 'bg-cyan-100 text-cyan-700',   label: 'Super' },
  superelite: { icon: Crown, gradient: 'from-amber-500 to-orange-600',    badge: 'bg-amber-100 text-amber-700', label: 'SuperElite' },
};

const SuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const { formatDate, formatDateTime, currentTime } = useTime();
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [confetti, setConfetti] = useState(true);
  const refId = `GR-${(user?.id ?? Date.now().toString()).slice(0,8).toUpperCase()}`;
  const tier = (user?.tier ?? 'none') as keyof typeof tierConfig;
  const cfg = tierConfig[tier] || tierConfig.none;
  const Icon = cfg.icon;

  useEffect(() => {
    addNotification({ type: 'success', title: '🎉 Payment Approved!', message: `Your ${cfg.label} upgrade is now active. You can withdraw your grant!` });
    const t = setTimeout(() => setConfetti(false), 5000);
    return () => clearTimeout(t);
  }, []);

  const handleReceipt = () => openReceipt({
    type: 'upgrade', userName: user?.fullName ?? '', userPhone: user?.phoneNumber,
    grantBalance: user?.grantBalance ?? 0, tier: user?.tier,
    amount: user?.tier === 'lite' ? 350 : user?.tier === 'super' ? 500 : 800,
    status: 'Approved', submittedAt: formatDateTime(currentTime), referenceId: refId,
    approvedAt: formatDateTime(currentTime),
  });

  const handleLetter = () => openAwardLetter({
    fullName: user?.fullName ?? '', address: user?.address ?? '',
    state: user?.state ?? '', grantBalance: user?.grantBalance ?? 0,
    tier: user?.tier ?? 'none', approvalDate: formatDate(new Date()), referenceId: refId,
  });

  return (
    <>
      {confetti && <Confetti />}
      <div className="min-h-screen flex items-center justify-center px-4 py-8 relative z-10 page-bg">
        <div className="max-w-md w-full animate-scale-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className={`bg-gradient-to-br ${cfg.gradient} p-8 text-center text-white`}>
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-scale-in">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              <h1 className="text-2xl font-black mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>Congratulations{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}!</h1>
              <p className="text-white/70 text-sm mb-3">Your payment has been approved</p>
              <div className={`inline-flex items-center gap-2 ${cfg.badge} px-4 py-1.5 rounded-full`}>
                <Icon className="w-4 h-4" />
                <span className="font-black text-sm">{cfg.label} Tier Active</span>
              </div>
            </div>

            <div className="p-6">
              {/* Summary */}
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 mb-5 space-y-2.5">
                {[
                  ['Reference', refId],
                  ['Grant Balance', `$${(user?.grantBalance ?? 0).toLocaleString()}`],
                  ['Account Tier', cfg.label],
                  ['Approved', formatDateTime(currentTime)],
                  ['Status', 'Active — Ready for Withdrawal'],
                ].map(([k,v]) => (
                  <div key={k} className="flex justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">{k}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">{v}</span>
                  </div>
                ))}
              </div>

              {/* What's next */}
              <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">Next Steps</p>
              <div className="space-y-3 mb-5">
                {[
                  { n:'1', t:'Withdraw Your Grant', d:'Dashboard → Withdraw Grant button' },
                  { n:'2', t:'Select Payment Method', d:'Bank, Crypto, PayPal, or Cash App' },
                  { n:'3', t:'Receive Funds', d:'Arrives within 24 hours of processing' },
                ].map(s => (
                  <div key={s.n} className="flex items-start gap-3">
                    <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${cfg.gradient} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white text-xs font-black">{s.n}</span>
                    </div>
                    <div><p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{s.t}</p><p className="text-xs text-slate-500 dark:text-slate-400">{s.d}</p></div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="space-y-2.5">
                {tier === 'superelite' && (
                  <Button onClick={() => navigate('/withdrawal')} className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-black py-4 rounded-2xl gap-2">
                    💰 Withdraw Your Grant Now
                  </Button>
                )}
                <Button onClick={() => navigate('/dashboard')} className={`w-full bg-gradient-to-r ${cfg.gradient} text-white font-black py-4 rounded-2xl gap-2`}>
                  <Home className="w-4 h-4" /> Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={handleReceipt} className="flex items-center justify-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-2xl text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors">
                    <Download className="w-4 h-4" /> Receipt
                  </button>
                  <button onClick={handleLetter} className="flex items-center justify-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 rounded-2xl text-amber-700 dark:text-amber-400 font-bold text-sm transition-colors border border-amber-200 dark:border-amber-700">
                    <FileText className="w-4 h-4" /> Award Letter
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default SuccessPage;
