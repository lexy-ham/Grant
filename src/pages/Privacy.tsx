import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export default function Privacy() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen px-4 py-8 overflow-x-hidden page-bg">
      <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mb-6 text-sm transition-colors"><ArrowLeft className="w-4 h-4" /> Back</button>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Privacy Policy</h1>
      <p className="text-slate-500 dark:text-slate-400 text-xs mb-8">Last updated: March 2026</p>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {[
          ['What Personal Data We Collect', 'Full name, address, state, zip code, date of birth, phone number, email address, Social Security Number (encrypted — see below), employment status, annual income, housing status, number of dependents, IP address at time of submission, uploaded identity documents, and browser/device information.'],
          ['How We Store It', 'All data is stored in Supabase databases hosted on secure, encrypted infrastructure. Your SSN is stored as a SHA-256 hash for duplicate detection and as AES-256 encrypted ciphertext for admin use only. The raw SSN is never stored in plain text after submission. Uploaded files are stored in encrypted Supabase Storage.'],
          ['SSN Handling', 'Your SSN is encrypted client-side before transmission. It is stored encrypted and can only be decrypted by authorized admin functions using keys that never appear in the frontend application. The SSN shown on your profile is always masked as ***-**-XXXX.'],
          ['Who Can Access It', 'Only authorized administrators can access your personal data. Your data is never sold to or shared with third parties, advertisers, or data brokers. Admin access is logged in our immutable activity log.'],
          ['How Long We Retain It', 'Your data is retained for the duration of your grant process and for up to 2 years thereafter for audit and compliance purposes. You may request deletion at any time by contacting support.'],
          ['Your Rights', 'You have the right to download all your personal data (available from your Profile page), request correction of inaccurate data, request deletion of your account and data (contact support), and receive a copy of what data we hold about you.'],
          ['Analytics', 'We use Umami Analytics, a privacy-first analytics tool. No cookies are used. No personal data is collected in analytics. We only collect aggregate page view data to improve the user experience.'],
          ['Contact for Privacy Concerns', 'Email: grant@gmail.com | WhatsApp: +19040403574 | Telegram: t.me/Dev0000000001'],
        ].map(([title, text]) => (
          <div key={title as string}><h3 className="font-bold text-slate-900 dark:text-white mb-2">{title}</h3><p>{text}</p></div>
        ))}
      </div>
      </div>
    </div>
  );
}
