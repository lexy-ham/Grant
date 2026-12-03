import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Shield, CheckCircle, TrendingUp, Users, Clock, Star, ChevronRight, Phone, Send, Mail, ArrowRight, Award, Zap, Menu, X } from 'lucide-react';

function useCountUp(target: number, duration = 2200, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setValue(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

const TICKER_ITEMS = [
  '🎉 John D. from Florida just received $94,500',
  '💰 Maria S. from Texas just received $127,000',
  '✅ Robert K. from Ohio just received $88,500',
  '🏆 Patricia L. from California just received $115,000',
  '🎊 David M. from New York just received $99,500',
  '💸 Angela R. from Georgia just received $78,000',
  '🌟 Michael B. from Arizona just received $134,000',
  '✨ Jennifer H. from Illinois just received $91,000',
  '🎁 Carlos M. from Nevada just received $108,000',
  '💎 Sarah K. from Washington just received $122,500',
  '🎯 Thomas B. from Pennsylvania just received $97,000',
  '🔥 Lisa W. from Michigan just received $85,500',
];

const TESTIMONIALS = [
  { name: 'Sarah M.', state: 'Florida', amount: '$94,000', quote: 'I never thought I would qualify but the process was incredibly simple. Received my funds within 24 hours of approval. This changed my family\'s life.', stars: 5, date: 'March 2026', verified: true },
  { name: 'James T.', state: 'Texas', amount: '$127,500', quote: 'The portal walked me through every single step. The admin team was extremely responsive and approved my application within hours. Highly recommend.', stars: 5, date: 'March 2026', verified: true },
  { name: 'Linda R.', state: 'California', amount: '$89,000', quote: 'I was skeptical at first but everything checked out. Professional system, outstanding support team. The SuperElite upgrade was absolutely worth it.', stars: 5, date: 'February 2026', verified: true },
  { name: 'Marcus W.', state: 'Georgia', amount: '$112,000', quote: 'Applied on a Monday and had full approval by Wednesday. The upgrade tier made the whole process instant. Funds arrived in my account next morning.', stars: 5, date: 'February 2026', verified: true },
  { name: 'Deborah A.', state: 'Ohio', amount: '$98,500', quote: 'As a single mother of 3, this grant was a lifeline. The application took me less than 10 minutes and customer support was available around the clock.', stars: 5, date: 'January 2026', verified: true },
  { name: 'Kevin P.', state: 'New York', amount: '$143,000', quote: 'Retired and on a fixed income, I qualified for more than I expected. The process was transparent, professional, and everything was explained clearly.', stars: 5, date: 'January 2026', verified: true },
  { name: 'Yolanda C.', state: 'Texas', amount: '$76,000', quote: 'I was unemployed for 8 months before finding this program. Within 3 days I had funds to start my small business. Cannot recommend enough.', stars: 5, date: 'December 2025', verified: true },
  { name: 'Robert F.', state: 'Arizona', amount: '$134,000', quote: 'Best decision I ever made was applying for this grant. My agent walked me through every step and the SuperElite processing was as advertised — instant.', stars: 5, date: 'December 2025', verified: true },
];

const US_STATES = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];

export default function Home() {
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const [testimonialPage, setTestimonialPage] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const distributed = useCountUp(2_400_000_000, 2500, statsVisible);
  const recipients   = useCountUp(47832, 2000, statsVisible);
  const approval     = useCountUp(98, 1500, statsVisible);
  const avgPayout    = useCountUp(89000, 2000, statsVisible);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsVisible(true); }, { threshold: 0.3 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const iv = setInterval(() => setTestimonialPage(p => (p + 1) % Math.ceil(TESTIMONIALS.length / 2)), 5000);
    return () => clearInterval(iv);
  }, []);

  // Close mobile menu on route change / scroll
  useEffect(() => {
    const close = () => setMobileMenuOpen(false);
    window.addEventListener('scroll', close, { passive: true });
    return () => window.removeEventListener('scroll', close);
  }, []);

  const fmt = (n: number) => n >= 1e9 ? `$${(n/1e9).toFixed(1)}B` : n >= 1e6 ? `$${(n/1e6).toFixed(0)}M` : `$${n.toLocaleString()}`;
  const visibleTestimonials = TESTIMONIALS.slice(testimonialPage * 2, testimonialPage * 2 + 2);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 overflow-x-hidden">

      {/* ── NAVBAR ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-sm border-b border-white/8">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Clickable Logo */}
          <Link to="/" className="flex items-center gap-2 group" onClick={() => setMobileMenuOpen(false)}>
            <div className="w-7 h-7 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
              <span className="text-white font-black text-sm">G</span>
            </div>
            <span className="text-white font-black text-sm tracking-wide" style={{ fontFamily: 'Syne, sans-serif' }}>Grant Portal</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            {[['Check Eligibility','/form'],['Calculator','/calculator'],['FAQ','/help'],['Tracker','/tracker']].map(([l,p]) => (
              <Link key={l} to={p} className="text-slate-400 hover:text-white text-sm font-medium transition-colors">{l}</Link>
            ))}
            <Link to="/form">
              <button className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-white font-black text-sm px-5 py-2 rounded-lg transition-all">
                Apply Now
              </button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-white rounded-lg hover:bg-white/10 transition-colors"
            onClick={() => setMobileMenuOpen(o => !o)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900/98 border-t border-white/8 py-4 px-4 animate-fade-in">
            <div className="flex flex-col gap-1">
              {[
                ['🏠 Home', '/'],
                ['📋 Check Eligibility', '/form'],
                ['📊 Calculator', '/calculator'],
                ['❓ FAQ & Help', '/help'],
                ['📍 Grant Tracker', '/tracker'],
                ['📄 Documents', '/documents'],
                ['📜 Terms', '/terms'],
                ['🔒 Privacy', '/privacy'],
              ].map(([l, p]) => (
                <Link key={l} to={p}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-300 hover:text-white hover:bg-white/10 text-sm font-medium px-4 py-3 rounded-xl transition-colors block">
                  {l}
                </Link>
              ))}
              <div className="border-t border-white/10 mt-2 pt-3 flex flex-col gap-2">
                <a href="tel:+19040403574" className="flex items-center gap-2 text-slate-400 hover:text-green-400 text-sm px-4 py-2">
                  <Phone className="w-4 h-4" /> +1 904 040 3574
                </a>
                <a href="mailto:grant@gmail.com" className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 text-sm px-4 py-2">
                  <Mail className="w-4 h-4" /> Email Support
                </a>
                <Link to="/form" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-black text-sm py-3 rounded-xl mt-1">
                    Apply for Grant Now
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* spacer for fixed nav */}
      <div className="h-14" />

      {/* ── HERO ── */}
      <section className="relative bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/8 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-400/6 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />

        <div className="relative z-10 max-w-4xl mx-auto px-4 pt-16 pb-12 text-center">
          <div className="inline-flex items-center gap-2.5 bg-cyan-500/15 border border-cyan-400/25 rounded-full px-5 py-2 mb-8 animate-fade-up">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-cyan-200 text-xs font-black tracking-widest uppercase">2026 Cycle — Accepting Applications</span>
          </div>

          <h1 className="text-4xl md:text-7xl font-black text-white mb-6 leading-tight animate-fade-up delay-100" style={{ fontFamily: 'Syne, sans-serif' }}>
            Health &<br />
            <span className="gradient-text">Community Grant</span>
          </h1>
          <p className="text-cyan-100/80 text-base md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-up delay-200">
            Eligible US citizens may qualify for up to <strong className="text-white">$250,000</strong> in grant assistance. Check your eligibility in under 2 minutes — completely free.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up delay-300">
            <Link to="/form">
              <button className="group inline-flex items-center justify-center gap-3 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-white font-black text-lg px-8 py-4 md:px-10 md:py-5 rounded-2xl shadow-2xl shadow-cyan-500/20 transition-all hover:scale-105 w-full sm:w-auto">
                Check My Grant Amount
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <Link to="/calculator">
              <button className="inline-flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-base px-8 py-4 md:py-5 rounded-2xl transition-all w-full sm:w-auto">
                <Zap className="w-4 h-4" /> Estimate Amount
              </button>
            </Link>
          </div>
          <p className="text-cyan-300/50 text-sm mt-4 animate-fade-up delay-400">Free · No commitment · Results in 60 seconds · No credit check</p>
        </div>

        {/* LIVE TICKER */}
        <div className="relative z-10 border-t border-white/8 bg-black/25 py-3 overflow-hidden ticker-wrap">
          <div className="flex whitespace-nowrap animate-ticker">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
              <span key={i} className="inline-flex items-center gap-2 text-white/80 text-sm px-8">
                {item}<span className="text-white/20 mx-2">|</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section ref={statsRef} className="bg-gradient-to-r from-slate-900 to-slate-800 py-12">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 text-center">
          {[
            { value: fmt(distributed), label: 'Total Distributed', icon: TrendingUp, color: 'text-cyan-400' },
            { value: recipients.toLocaleString() + '+', label: 'Recipients Paid', icon: Users, color: 'text-teal-400' },
            { value: approval + '%', label: 'Approval Rate', icon: CheckCircle, color: 'text-emerald-400' },
            { value: '$' + avgPayout.toLocaleString(), label: 'Average Payout', icon: Award, color: 'text-amber-400' },
          ].map(({ value, label, icon: Icon, color }) => (
            <div key={label} className="group">
              <Icon className={`w-6 h-6 md:w-7 md:h-7 ${color} mx-auto mb-3 group-hover:scale-110 transition-transform`} />
              <p className="text-2xl md:text-3xl font-black text-white mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{value}</p>
              <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-16 md:py-20 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12 md:mb-14">
            <span className="text-cyan-600 font-black text-xs uppercase tracking-widest bg-cyan-50 dark:bg-cyan-900/30 px-4 py-2 rounded-full">Simple Process</span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mt-4" style={{ fontFamily: 'Syne, sans-serif' }}>How It Works</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { step: '01', title: 'Check Eligibility', desc: 'Fill in your basic info — name, address, income. Takes less than 2 minutes. Completely free.', icon: '📋', color: 'bg-blue-600' },
              { step: '02', title: 'Upload Documents', desc: 'Upload your ID for priority processing. Our team reviews your submission within 24 hours.', icon: '📄', color: 'bg-cyan-600' },
              { step: '03', title: 'Receive Funds', desc: 'Once approved, funds go directly to your bank, crypto, PayPal, or Cash App within 24 hours.', icon: '💰', color: 'bg-emerald-600' },
            ].map((item) => (
              <div key={item.step} className="group bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-7 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className={`w-11 h-11 ${item.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <span className="text-xl">{item.icon}</span>
                </div>
                <p className="text-xs font-black text-slate-300 dark:text-slate-500 tracking-widest mb-2">STEP {item.step}</p>
                <h3 className="text-base md:text-lg font-black text-slate-800 dark:text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>{item.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/form">
              <button className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-black px-8 md:px-10 py-4 rounded-2xl transition-all hover:scale-105 shadow-lg">
                Start Application <ChevronRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-16 md:py-20 bg-white dark:bg-slate-950">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-cyan-600 font-black text-xs uppercase tracking-widest bg-cyan-50 dark:bg-cyan-900/30 px-4 py-2 rounded-full">Real Recipients</span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mt-4" style={{ fontFamily: 'Syne, sans-serif' }}>What Recipients Say</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4 mb-6 min-h-[240px]">
            {visibleTestimonials.map((t, i) => (
              <div key={`${testimonialPage}-${i}`} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 md:p-6 animate-scale-in">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.stars }).map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}
                  {t.verified && <span className="ml-2 text-[10px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-black flex items-center gap-1"><CheckCircle className="w-2.5 h-2.5" />Verified</span>}
                </div>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-4 italic">"{t.quote}"</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-xl flex items-center justify-center shrink-0">
                      <span className="text-white font-black text-sm">{t.name[0]}</span>
                    </div>
                    <div>
                      <p className="font-black text-slate-800 dark:text-slate-100 text-sm">{t.name}</p>
                      <p className="text-slate-400 text-xs">{t.state} · {t.date}</p>
                    </div>
                  </div>
                  <span className="text-emerald-600 font-black text-lg shrink-0 ml-2">{t.amount}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-2 mb-8">
            {Array.from({ length: Math.ceil(TESTIMONIALS.length / 2) }).map((_, i) => (
              <button key={i} onClick={() => setTestimonialPage(i)}
                className={`h-2 rounded-full transition-all ${i === testimonialPage ? 'bg-cyan-600 w-6' : 'bg-slate-300 dark:bg-slate-700 w-2'}`} />
            ))}
          </div>
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-5 md:p-6 grid grid-cols-3 gap-4 text-center">
            {[['4.9/5.0', 'Average Rating'], ['47,000+', 'Happy Recipients'], ['98%', 'Recommend Us']].map(([v, l]) => (
              <div key={l}>
                <p className="text-xl md:text-2xl font-black text-white" style={{ fontFamily: 'Syne, sans-serif' }}>{v}</p>
                <p className="text-slate-400 text-xs mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECURITY ── */}
      <section className="py-14 md:py-16 bg-gradient-to-br from-slate-900 to-slate-950">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-center text-slate-400 text-xs uppercase tracking-widest mb-8 font-semibold">Security & Compliance</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
            {[
              { icon: '🔒', title: '256-bit SSL', desc: 'Bank-grade encryption' },
              { icon: '🛡️', title: 'SOC 2 Type II', desc: 'Certified protection' },
              { icon: '✅', title: 'ID Verified', desc: 'All applicants screened' },
              { icon: '🏦', title: 'Secure Transfers', desc: 'Funds protected always' },
            ].map(b => (
              <div key={b.title} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center hover:bg-white/8 transition-colors">
                <div className="text-2xl md:text-3xl mb-2">{b.icon}</div>
                <p className="text-white font-black text-xs md:text-sm mb-1">{b.title}</p>
                <p className="text-slate-500 text-xs">{b.desc}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 text-slate-400 text-sm text-center">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
            <p>Your information is encrypted and never sold to third parties</p>
          </div>
        </div>
      </section>

      {/* ── STATES ── */}
      <section className="py-14 md:py-16 bg-white dark:bg-slate-950">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>Available Nationwide</h2>
            <p className="text-slate-500 text-sm">Open to eligible residents in all 50 US states</p>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center mb-10">
            {US_STATES.map(s => (
              <span key={s} className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 hover:text-cyan-700 hover:border-cyan-200 transition-colors cursor-default">{s}</span>
            ))}
          </div>
          <div className="text-center">
            <Link to="/form">
              <button className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-black px-8 md:px-12 py-4 md:py-5 rounded-2xl shadow-xl transition-all hover:scale-105">
                Check Your Eligibility Now <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-slate-950 text-white py-12 md:py-14 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-10 mb-10">
            <div className="md:col-span-2">
              {/* Clickable logo in footer */}
              <Link to="/" className="flex items-center gap-2 mb-3 group w-fit">
                <div className="w-7 h-7 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-black text-sm">G</span>
                </div>
                <h3 className="font-black text-lg gradient-text" style={{ fontFamily: 'Syne, sans-serif' }}>Grant Portal</h3>
              </Link>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">Health & Community Grant Support Program. Helping eligible US citizens access grant assistance nationwide since 2020.</p>
              <div className="flex gap-3">
                {/* Clickable social icons */}
                <a href="https://wa.me/19040403574" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="w-9 h-9 bg-white/10 hover:bg-green-600 rounded-xl flex items-center justify-center transition-colors">
                  <Phone className="w-4 h-4" />
                </a>
                <a href="https://t.me/Dev0000000001" target="_blank" rel="noopener noreferrer" aria-label="Telegram" className="w-9 h-9 bg-white/10 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-colors">
                  <Send className="w-4 h-4" />
                </a>
                <a href="mailto:grant@gmail.com" aria-label="Email" className="w-9 h-9 bg-white/10 hover:bg-cyan-600 rounded-xl flex items-center justify-center transition-colors">
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-black text-xs uppercase tracking-widest text-slate-500 mb-4">Quick Links</h4>
              {[
                ['Check Eligibility', '/form'],
                ['Grant Calculator', '/calculator'],
                ['FAQ & Help', '/help'],
                ['Grant Tracker', '/tracker'],
                ['Documents', '/documents'],
                ['Terms of Service', '/terms'],
                ['Privacy Policy', '/privacy'],
              ].map(([label, path]) => (
                <Link key={label} to={path} className="block text-slate-400 hover:text-cyan-400 text-sm mb-2 transition-colors">{label}</Link>
              ))}
            </div>
            <div>
              <h4 className="font-black text-xs uppercase tracking-widest text-slate-500 mb-4">Contact Us</h4>
              <div className="space-y-3">
                {/* Fully clickable phone */}
                <a href="tel:+19040403574" className="flex items-center gap-2 text-slate-400 hover:text-green-400 text-sm transition-colors">
                  <Phone className="w-3.5 h-3.5" /> +1 904 040 3574
                </a>
                {/* Fully clickable WhatsApp */}
                <a href="https://wa.me/19040403574" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-slate-400 hover:text-green-400 text-sm transition-colors">
                  <Phone className="w-3.5 h-3.5" /> WhatsApp Chat
                </a>
                {/* Fully clickable Telegram */}
                <a href="https://t.me/Dev0000000001" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-slate-400 hover:text-blue-400 text-sm transition-colors">
                  <Send className="w-3.5 h-3.5" /> Telegram
                </a>
                {/* Fully clickable email */}
                <a href="mailto:grant@gmail.com" className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 text-sm transition-colors break-all">
                  <Mail className="w-3.5 h-3.5 shrink-0" /> grant@gmail.com
                </a>
              </div>
            </div>
          </div>
          {/* Footer bottom — updated copyright year */}
          <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-slate-600 text-xs text-center md:text-left">
              © {new Date().getFullYear()} Health & Community Grant Support Program. All rights reserved.
            </p>
            <div className="flex gap-4">
              <Link to="/terms" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Terms</Link>
              <Link to="/privacy" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Privacy</Link>
              <Link to="/help" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">FAQ</Link>
              <Link to="/calculator" className="text-slate-600 hover:text-slate-400 text-xs transition-colors">Calculator</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
