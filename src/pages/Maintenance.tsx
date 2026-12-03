import { useEffect } from 'react';
import { Phone, Send, Mail } from 'lucide-react';
export default function Maintenance() {
  useEffect(() => {
    const interval = setInterval(() => { window.location.reload(); }, 60000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">🔧</div>
        <h1 className="text-3xl font-black text-white mb-3">We'll Be Right Back</h1>
        <p className="text-slate-400 mb-8 leading-relaxed">The Grant Portal is currently undergoing scheduled maintenance. We apologize for the inconvenience. Please check back shortly.</p>
        <div className="bg-white/10 border border-white/20 rounded-2xl p-5 space-y-3">
          <p className="text-slate-300 text-sm font-semibold mb-3">Need urgent help? Contact us:</p>
          <a href="https://wa.me/19040403574" className="flex items-center gap-3 text-white hover:text-green-400 text-sm transition-colors"><Phone className="w-4 h-4" /> +19040403574 (WhatsApp)</a>
          <a href="https://t.me/Dev0000000001" className="flex items-center gap-3 text-white hover:text-blue-400 text-sm transition-colors"><Send className="w-4 h-4" /> t.me/Dev0000000001</a>
          <a href="mailto:grant@gmail.com" className="flex items-center gap-3 text-white hover:text-cyan-400 text-sm transition-colors"><Mail className="w-4 h-4" /> grant@gmail.com</a>
        </div>
        <p className="text-slate-600 text-xs mt-6">This page refreshes automatically every 60 seconds.</p>
      </div>
    </div>
  );
}
