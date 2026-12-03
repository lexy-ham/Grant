import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Zap, Crown, Check, Clock, Users, AlertTriangle, ChevronRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

// Tier price is calculated based on grant balance
function calcTierPrice(grantBalance: number, low: number, high: number): number {
  // $50k grant → low end, $250k grant → high end
  const pct = Math.min(Math.max((grantBalance - 50000) / 200000, 0), 1);
  const price = Math.round((low + pct * (high - low)) / 5) * 5;
  return price;
}

const TIER_CONFIGS = [
  {
    id: 'lite' as const,
    name: 'Lite',
    icon: Star,
    baseGradient: 'from-slate-700 to-slate-900',
    badgeColor: 'bg-slate-100 text-slate-700',
    accentColor: 'border-slate-400',
    baseLow: 350, baseHigh: 650,
    description: 'Standard priority processing',
    features: ['Priority in first batch', 'Email support', 'Standard processing', 'Queue position tracking'],
    estimatedWait: '2–4 hours',
    recommended: false,
  },
  {
    id: 'super' as const,
    name: 'Super',
    icon: Zap,
    baseGradient: 'from-cyan-700 to-teal-800',
    badgeColor: 'bg-cyan-100 text-cyan-700',
    accentColor: 'border-cyan-500',
    baseLow: 500, baseHigh: 1000,
    description: 'First-response priority',
    features: ['First-response priority', 'Priority email support', 'Faster processing', 'Queue position #1 guaranteed', 'Dedicated agent'],
    estimatedWait: '30–60 minutes',
    recommended: true,
  },
  {
    id: 'superelite' as const,
    name: 'SuperElite',
    icon: Crown,
    baseGradient: 'from-amber-500 to-orange-600',
    badgeColor: 'bg-amber-100 text-amber-700',
    accentColor: 'border-amber-500',
    baseLow: 800, baseHigh: 1500,
    description: 'Instant VIP withdrawal',
    features: ['Instant withdrawal — no queue', 'VIP 24/7 support', 'Dedicated senior agent', 'Same-day fund release', 'Priority verification'],
    estimatedWait: 'Instant',
    recommended: false,
  },
];

export default function UpgradeOptions() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const grantBalance = user?.grantBalance ?? 150000;

  return (
    <div className="min-h-screen px-4 py-6 pb-24 overflow-x-hidden page-bg">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6 animate-fade-up">
          <button onClick={() => navigate('/dashboard')} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Upgrade Account</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select a plan to unlock withdrawal</p>
          </div>
        </div>

        {/* Grant balance reference */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-4 mb-6 animate-fade-up delay-100">
          <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">Your Grant Balance</p>
          <p className="text-3xl font-black text-white">${grantBalance.toLocaleString()}</p>
          <p className="text-slate-400 text-xs mt-1">Processing fee scales with your grant amount</p>
        </div>

        {/* Alert */}
        <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-4 mb-6 animate-fade-up delay-150">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed">
            An account upgrade is required to process your grant withdrawal. This one-time fee covers processing and agent verification.
          </p>
        </div>

        {/* Tier cards */}
        <div className="space-y-4">
          {TIER_CONFIGS.map((tier, i) => {
            const Icon = tier.icon;
            const price = calcTierPrice(grantBalance, tier.baseLow, tier.baseHigh);
            const isSelected = selected === tier.id;
            return (
              <div key={tier.id} onClick={() => setSelected(tier.id)}
                className={`relative rounded-3xl border-2 cursor-pointer transition-all duration-300 overflow-hidden ${isSelected ? `${tier.accentColor} scale-[1.02] shadow-xl` : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'} animate-fade-up`}
                style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
                {tier.recommended && <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-cyan-600 to-teal-600 text-white text-center text-[10px] font-black py-1 uppercase tracking-widest">⭐ Most Popular</div>}
                <div className={`bg-gradient-to-br ${tier.baseGradient} ${tier.recommended ? 'pt-7' : 'pt-5'} pb-5 px-5`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-black text-white text-lg" style={{ fontFamily: 'Syne, sans-serif' }}>{tier.name}</h3>
                        <p className="text-white/70 text-xs">{tier.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black text-white">${price}</p>
                      <p className="text-white/60 text-[10px]">one-time fee</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800 px-5 py-4">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {tier.estimatedWait}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {tier.features.map(f => (
                      <div key={f} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span className="text-xs text-slate-600 dark:text-slate-300">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {isSelected && (
                  <div className="absolute top-4 right-4">
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
                      <Check className="w-4 h-4 text-emerald-600" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Continue button */}
        <div className="mt-6 animate-fade-up delay-500">
          <button
            disabled={!selected}
            onClick={() => selected && navigate(`/upgrade/payment/${selected}`)}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-white text-base transition-all ${selected ? 'bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-lg hover:scale-[1.02]' : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'}`}>
            {selected ? `Continue with ${TIER_CONFIGS.find(t => t.id === selected)?.name}` : 'Select a Plan'} {selected && <ChevronRight className="w-5 h-5" />}
          </button>
          <p className="text-center text-xs text-slate-400 mt-3">All payments are reviewed within 24 hours</p>
        </div>
      </div>
    </div>
  );
}
