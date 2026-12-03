import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, ChevronDown, Phone, Send, Mail, MessageCircle } from 'lucide-react';

const FAQS = [
  { section: 'Getting Started', items: [
    { q: 'What is the Health & Community Grant Program?', a: 'The Health & Community Grant Support Program helps eligible US citizens access federal and community grant funds. We verify your eligibility, calculate your grant amount, and assist with the disbursement process.' },
    { q: 'Who is eligible to apply?', a: 'US citizens and permanent residents aged 18+ are eligible to apply. Eligibility is based on income level, employment status, housing situation, household size, and other qualifying factors.' },
    { q: 'How long does the application take?', a: 'The initial eligibility check takes under 2 minutes. Full processing after payment verification is typically completed within 24–48 hours depending on your selected tier.' },
    { q: 'Is there a fee to apply?', a: 'The initial eligibility check is completely free. To unlock your grant disbursement, you select an account upgrade tier (Lite $50 / Super $80 / SuperElite $200) which covers processing and priority fees.' },
  ]},
  { section: 'Grant Amount & Calculation', items: [
    { q: 'How is my grant amount calculated?', a: 'Your grant amount is calculated based on your state, annual income, employment status, housing situation, household size, and number of dependents. The average payout is $89,000 with amounts ranging from $50,000 to $250,000.' },
    { q: 'Can my grant amount change?', a: 'Your calculated grant amount is locked at the time of application and remains valid for 3 days. Uploading identity documents can increase your grant priority and potentially unlock higher amounts.' },
    { q: 'Why does my dashboard show a large balance?', a: 'The balance shown is your pre-qualified grant amount based on your eligibility profile. This amount is released for withdrawal after your account upgrade is processed and verified by admin.' },
  ]},
  { section: 'Upgrade Tiers Explained', items: [
    { q: 'What are the upgrade tiers?', a: 'Lite ($50) — Standard processing, random queue position 10–50, 2–4 hour wait. Super ($80) — Priority processing, guaranteed queue position #1, 30–60 min wait. SuperElite ($200) — Instant withdrawal, no queue, 24/7 VIP support, dedicated agent.' },
    { q: 'Which tier should I choose?', a: 'SuperElite is recommended for fastest processing and guaranteed results. If you want your funds as quickly as possible without waiting in a queue, SuperElite is the best choice. Lite and Super still process but may take longer depending on agent availability.' },
    { q: 'Can I upgrade from Lite to SuperElite later?', a: 'Yes. If your Lite or Super payment is not approved quickly, you will be given the option to upgrade to SuperElite for instant processing.' },
  ]},
  { section: 'Payment Methods', items: [
    { q: 'What payment methods are accepted for upgrades?', a: 'We accept Gift Cards (Amazon, Google Play, iTunes, etc.), Cryptocurrency (BTC, ETH, SOL, BNB, USDT), Bank Transfer, and Credit/Debit Card. For bank and card payments, contact support directly.' },
    { q: 'Do I need to upload proof for crypto payments?', a: 'Yes. After sending crypto to one of our wallet addresses, you must upload a screenshot of your transaction as proof of payment before submitting.' },
    { q: 'What gift cards are accepted?', a: 'We accept most major gift cards including Amazon, Google Play, Apple iTunes, Steam, eBay, Vanilla Visa, and others. Upload a clear photo of the front of the card showing the balance and code.' },
  ]},
  { section: 'Withdrawal Process', items: [
    { q: 'How do I withdraw my grant?', a: 'From your dashboard, click "Withdraw Grant". Enter your PIN, select your withdrawal method (bank, crypto, PayPal, Cash App, etc.), enter your account details, and submit. Your withdrawal is processed after admin verification.' },
    { q: 'How long does withdrawal take?', a: 'SuperElite users receive funds within 24 hours of approval. Lite and Super users are processed in queue order. Average withdrawal time is 24–48 hours after admin approval.' },
    { q: 'What withdrawal methods are available?', a: 'PayPal, Cash App, Bank Transfer (ACH), Cryptocurrency, Digital Wallet (Apple Pay, Google Pay), and International Wire Transfer. All methods require verified account details.' },
    { q: 'Can I withdraw to multiple accounts?', a: 'Currently withdrawals are processed to one account at a time. Contact support if you need to split your withdrawal across multiple accounts.' },
  ]},
  { section: 'Account & Security', items: [
    { q: 'How is my SSN protected?', a: 'Your SSN is encrypted using AES-256 encryption before storage. It is never stored in plain text and is only accessible through secure admin channels. It is never sold or shared with third parties.' },
    { q: 'What is the PIN used for?', a: 'Your PIN (provided separately) is used to authorize withdrawal requests. This adds a security layer so only you can initiate withdrawals from your account.' },
    { q: 'Can I change my account information?', a: 'Yes, visit your Profile page to update your phone number, email, and address. Your SSN and date of birth cannot be changed after submission. Contact support for any corrections.' },
  ]},
  { section: 'Contact & Support', items: [
    { q: 'How do I contact support?', a: 'You can reach us via WhatsApp at +19040403574, Telegram at t.me/Dev0000000001, or Email at grant@gmail.com. WhatsApp is the fastest for urgent issues.' },
    { q: 'What are support hours?', a: 'Our support team is available 24/7 for SuperElite users. For Lite and Super users, support is available Monday–Friday 9AM–9PM EST and weekends 10AM–6PM EST.' },
  ]},
  { section: 'Troubleshooting', items: [
    { q: 'My payment shows as rejected — what do I do?', a: 'Check the rejection reason shown on your dashboard. Common reasons: unclear image, invalid gift card, insufficient amount. Contact support on WhatsApp with your payment details and we will resolve it.' },
    { q: 'I submitted my payment but the dashboard still shows pending', a: 'Admin reviews happen continuously. If your payment has been pending for more than 2 hours, contact support on WhatsApp with your submission reference ID.' },
    { q: 'I cannot log back into my dashboard', a: 'Your session is stored in your browser. If you cleared your browser data, use the same device and browser you originally applied on. If the issue persists, contact support with your full name and phone number.' },
  ]},
];

const MOST_ASKED = ['Who is eligible to apply?', 'Which tier should I choose?', 'How do I withdraw my grant?', 'What payment methods are accepted for upgrades?', 'How is my SSN protected?'];

export default function Help() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggle = (key: string) => setOpenItems(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); return s; });

  const filtered = search
    ? FAQS.map(section => ({ ...section, items: section.items.filter(item => item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase())) })).filter(s => s.items.length > 0)
    : FAQS;

  const highlight = (text: string) => {
    if (!search) return text;
    const regex = new RegExp(`(${search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200 rounded">$1</mark>');
  };

  return (
    <div className="min-h-screen px-4 py-6 overflow-x-hidden page-bg">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-colors"><ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" /></button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white">FAQ & Help Center</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Find answers to common questions</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search questions..."
            className="w-full h-12 pl-11 pr-4 bg-white dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-cyan-500 shadow-sm" />
        </div>

        {/* Most asked */}
        {!search && (
          <div className="bg-cyan-50 border border-cyan-200 rounded-2xl p-4 mb-6">
            <p className="text-xs font-black uppercase tracking-widest text-cyan-600 mb-3">Most Asked</p>
            <div className="space-y-2">
              {MOST_ASKED.map(q => {
                const item = FAQS.flatMap(s => s.items).find(i => i.q === q);
                if (!item) return null;
                const key = `most-${q}`;
                return (
                  <div key={key}>
                    <button onClick={() => toggle(key)} className="w-full flex items-center justify-between text-left gap-2 py-1.5">
                      <span className="text-sm font-semibold text-cyan-800">{q}</span>
                      <ChevronDown className={`w-4 h-4 text-cyan-600 flex-shrink-0 transition-transform ${openItems.has(key) ? 'rotate-180' : ''}`} />
                    </button>
                    {openItems.has(key) && <p className="text-sm text-cyan-700 pb-2 leading-relaxed">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FAQ sections */}
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-semibold mb-1">No results found</p>
            <p className="text-slate-400 text-sm">Can't find your answer? Contact support below.</p>
          </div>
        ) : (
          filtered.map(section => (
            <div key={section.section} className="mb-5">
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 px-1">{section.section}</h2>
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                {section.items.map((item, idx) => {
                  const key = `${section.section}-${idx}`;
                  return (
                    <div key={key} className={`border-b border-slate-100 dark:border-slate-700 last:border-none`}>
                      <button onClick={() => toggle(key)} className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100" dangerouslySetInnerHTML={{ __html: highlight(item.q) }} />
                        <ChevronDown className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${openItems.has(key) ? 'rotate-180' : ''}`} />
                      </button>
                      {openItems.has(key) && (
                        <div className="px-4 pb-4">
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: highlight(item.a) }} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* Contact cards */}
        <div className="mt-8">
          <p className="text-center text-slate-500 text-sm font-semibold mb-4">Still need help?</p>
          <div className="grid grid-cols-1 gap-3">
            <a href="https://wa.me/19040403574" className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-2xl hover:bg-green-100 transition-colors">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0"><Phone className="w-5 h-5 text-white" /></div>
              <div><p className="font-bold text-green-800 text-sm">WhatsApp — Fastest Response</p><p className="text-green-600 text-xs">+19040403574</p></div>
            </a>
            <a href="https://t.me/Dev0000000001" className="flex items-center gap-4 p-4 bg-blue-50 border border-blue-200 rounded-2xl hover:bg-blue-100 transition-colors">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0"><Send className="w-5 h-5 text-white" /></div>
              <div><p className="font-bold text-blue-800 text-sm">Telegram</p><p className="text-blue-600 text-xs">t.me/Dev0000000001</p></div>
            </a>
            <a href="mailto:grant@gmail.com" className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-slate-100 transition-colors">
              <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0"><Mail className="w-5 h-5 text-white" /></div>
              <div><p className="font-bold text-slate-800 text-sm">Email Support</p><p className="text-slate-500 text-xs">grant@gmail.com</p></div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
