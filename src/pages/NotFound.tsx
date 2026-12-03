import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        {/* Animated 404 */}
        <div className="relative mb-8">
          <p className="text-[120px] md:text-[160px] font-black text-white/5 leading-none select-none" style={{ fontFamily: 'Syne, sans-serif' }}>
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl animate-float">🔍</div>
          </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-black text-white mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>
          Page Not Found
        </h1>
        <p className="text-slate-400 text-base mb-8 leading-relaxed">
          Oops! The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-6 py-3 rounded-xl transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          <Link to="/">
            <button className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-white font-black px-6 py-3 rounded-xl transition-all w-full">
              <Home className="w-4 h-4" /> Home Page
            </button>
          </Link>
        </div>

        {/* Quick links */}
        <div className="mt-10 pt-8 border-t border-white/10">
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-4 font-semibold">Quick Links</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              ['Check Eligibility', '/form'],
              ['Dashboard', '/dashboard'],
              ['Grant Calculator', '/calculator'],
              ['FAQ & Help', '/help'],
              ['Contact Support', 'https://wa.me/19040403574'],
            ].map(([label, path]) =>
              path.startsWith('http') ? (
                <a key={label} href={path} target="_blank" rel="noopener noreferrer"
                  className="text-slate-400 hover:text-cyan-400 text-sm px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-colors">
                  {label}
                </a>
              ) : (
                <Link key={label} to={path}
                  className="text-slate-400 hover:text-cyan-400 text-sm px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-colors">
                  {label}
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
