import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export default function Terms() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen px-4 py-8 overflow-x-hidden page-bg">
      <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mb-6 text-sm transition-colors"><ArrowLeft className="w-4 h-4" /> Back</button>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Terms of Service</h1>
      <p className="text-slate-500 dark:text-slate-400 text-xs mb-8">Last updated: March 2026</p>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {[
          ['1. What This Portal Is', 'The Health & Community Grant Support Program is an assistance platform that helps eligible US citizens check their grant eligibility, navigate the application process, and receive funds. This portal facilitates the grant process through a structured verification and upgrade system.'],
          ['2. What This Portal Is Not', 'This portal does not guarantee grant approval. Eligibility checks are based on provided information. Actual disbursement is contingent on account verification, upgrade payment processing, and admin approval. Results may vary based on individual circumstances.'],
          ['3. Data Collected', 'We collect your name, address, SSN (encrypted), date of birth, phone number, email address, income information, housing status, IP address, and uploaded documents. This information is used solely for eligibility verification and grant processing.'],
          ['4. How Data Is Stored', 'All personal data is stored in encrypted Supabase databases with AES-256 encryption. SSNs are hashed and encrypted and never stored in plain text. Files are stored in secure cloud storage with access controls.'],
          ['5. User Responsibilities', 'You agree to provide accurate and truthful information. Submitting false information may result in disqualification and legal action. You are responsible for maintaining the security of your PIN and account access.'],
          ['6. Upgrade Payments', 'Upgrade tier payments (Lite $50 / Super $80 / SuperElite $200) are processing fees that enable grant disbursement. These fees are non-refundable once payment is verified and processed. Payments that cannot be verified will be reviewed case by case.'],
          ['7. No Guarantee of Payment', 'While the vast majority of verified applicants receive their grants, we cannot guarantee disbursement in all cases. If for any reason your application cannot be processed, our support team will work with you to resolve the issue.'],
          ['8. Contact Information', 'For questions about these terms, contact us at grant@gmail.com or via WhatsApp at +19040403574.'],
        ].map(([title, text]) => (
          <div key={title as string}><h3 className="font-bold text-slate-900 dark:text-white mb-2">{title}</h3><p>{text}</p></div>
        ))}
      </div>
      </div>
    </div>
  );
}
