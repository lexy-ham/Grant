import { useNavigate, useLocation } from 'react-router-dom';
import { Home, GitBranch, List, FileText, User } from 'lucide-react';

const TABS = [
  { label: 'Home', icon: Home, path: '/dashboard' },
  { label: 'Tracker', icon: GitBranch, path: '/tracker' },
  { label: 'History', icon: List, path: '/transactions' },
  { label: 'Docs', icon: FileText, path: '/documents' },
  { label: 'Profile', icon: User, path: '/profile' },
];

const PROTECTED = ['/dashboard', '/tracker', '/transactions', '/documents', '/profile', '/withdrawal', '/upgrade'];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const show = PROTECTED.some(p => location.pathname.startsWith(p));
  if (!show) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-700/50 flex md:hidden shadow-2xl"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {TABS.map(tab => {
        const Icon = tab.icon;
        const active = location.pathname === tab.path || (tab.path !== '/dashboard' && location.pathname.startsWith(tab.path));
        return (
          <button key={tab.path} onClick={() => navigate(tab.path)}
            className={`flex-1 flex flex-col items-center py-2.5 gap-1 transition-all relative ${active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'}`}>
            {active && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-cyan-600 dark:bg-cyan-400 rounded-full" />
            )}
            <div className={`p-1.5 rounded-xl transition-colors ${active ? 'bg-cyan-50 dark:bg-cyan-900/30' : ''}`}>
              <Icon className={`w-5 h-5 transition-transform ${active ? 'scale-110' : ''}`} />
            </div>
            <span className={`text-[10px] font-bold ${active ? 'font-black' : ''}`}>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
