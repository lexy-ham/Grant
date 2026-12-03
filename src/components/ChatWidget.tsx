import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Phone, Mail, ChevronDown, Bot, Loader2 } from 'lucide-react';

const FAQ: { q: string; a: string; tags: string[] }[] = [
  { q: 'How do I withdraw my grant?', a: 'From your dashboard, click "Withdraw Grant". Enter your PIN, select your payment method (bank, crypto, PayPal, Cash App), enter account details, and submit. SuperElite users get instant processing.', tags: ['withdraw', 'cash out', 'get money'] },
  { q: 'What is the upgrade tier and why do I need it?', a: 'An account upgrade tier (Lite/Super/SuperElite) is required to process your grant disbursement. The fee covers agent verification and processing. SuperElite gives you instant withdrawal with no queue.', tags: ['upgrade', 'tier', 'plan', 'fee'] },
  { q: 'How long does approval take?', a: 'SuperElite: instant after payment verification. Super: 30–60 minutes. Lite: 2–4 hours depending on queue. All payments are reviewed within 24 hours.', tags: ['how long', 'approval', 'wait', 'time'] },
  { q: 'What payment methods are accepted for upgrades?', a: 'We accept Gift Cards (Amazon, Google Play, Apple iTunes, etc.), Cryptocurrency (BTC, ETH, SOL, BNB, USDT), Credit/Debit Card, and Bank Transfer. Gift Cards and Crypto have the fastest processing.', tags: ['payment', 'method', 'accept', 'pay'] },
  { q: 'My payment was rejected — what do I do?', a: 'Common reasons: unclear image, already-used card, insufficient amount, or suspicious activity. Contact our support on WhatsApp +19040403574 with your reference ID for immediate assistance.', tags: ['reject', 'denied', 'declined', 'rejected'] },
  { q: 'How do I check my application status?', a: 'Visit your Dashboard to see your current status, tier, and balance. Use the Tracker page to see a step-by-step breakdown of your application progress.', tags: ['status', 'check', 'qualified', 'application'] },
  { q: 'Is my personal information secure?', a: 'Yes. All data is encrypted with AES-256. Your SSN is hashed and never stored in plain text. We are SOC 2 compliant and your data is never sold to third parties.', tags: ['secure', 'safe', 'privacy', 'ssn', 'data'] },
  { q: 'How do I contact support?', a: 'WhatsApp: +19040403574 (fastest), Telegram: t.me/Dev0000000001, Email: grant@gmail.com. SuperElite users get 24/7 VIP support.', tags: ['contact', 'support', 'help', 'human', 'agent'] },
  { q: 'Can I apply if I have bad credit?', a: 'Yes! This is a grant program, not a loan. Credit scores do not affect eligibility. You qualify based on income level, housing status, household size, and other community need factors.', tags: ['credit', 'bad credit', 'score', 'eligible'] },
  { q: 'Why does my grant balance show $0 after withdrawal?', a: 'After a successful withdrawal is processed, your displayed balance resets to $0 to reflect the disbursement. Your receipt contains the full transaction record. Contact support if you believe this is an error.', tags: ['balance', 'zero', '$0', 'after withdrawal'] },
  { q: 'What states are eligible for the grant?', a: 'All 50 US states are eligible. The grant program is available to all US citizens and permanent residents age 18 and older nationwide.', tags: ['state', 'eligible', 'where', 'location'] },
  { q: 'How is my grant amount calculated?', a: 'Your grant amount is based on your state, annual income, employment status, housing situation, household size, and number of dependents. Higher need = higher potential grant. Average payout is $89,000.', tags: ['calculate', 'amount', 'how much', 'grant amount'] },
  { q: 'Can I apply again if I was rejected?', a: 'If your upgrade payment was rejected, you can resubmit with corrected payment information. If your application itself was denied, contact support to review your eligibility.', tags: ['apply again', 'reapply', 're-apply'] },
  { q: 'What gift cards are accepted?', a: 'Amazon, Google Play, Apple iTunes, Steam, eBay, Vanilla Visa, Walmart, Target, Best Buy, and most major retailers. Send a clear photo of the front of the card showing the balance and code.', tags: ['gift card', 'amazon', 'google play', 'apple'] },
  { q: 'How do I get the award letter?', a: 'After your upgrade is approved, go to the Success page or Dashboard and click "Award Letter". This generates a professional official grant award notification document you can print or save as PDF.', tags: ['award letter', 'letter', 'document', 'official'] },
];

function getBotReply(msg: string): string {
  const lower = msg.toLowerCase();
  for (const faq of FAQ) {
    if (faq.tags.some(tag => lower.includes(tag))) return faq.a;
  }
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) return "Hello! Welcome to the Health & Community Grant Support Program. I'm here to help. What would you like to know?";
  if (lower.includes('thank')) return "You're welcome! Is there anything else I can help you with?";
  if (lower.includes('crypto') || lower.includes('bitcoin') || lower.includes('eth')) return 'We accept Bitcoin (BTC), Ethereum (ETH), Solana (SOL), BNB, and USDT. After sending, upload a screenshot of your transaction as proof of payment.';
  return "I couldn't find a specific answer for that. Please contact our support team directly:\n\n📱 WhatsApp: +19040403574\n💬 Telegram: t.me/Dev0000000001\n📧 Email: grant@gmail.com\n\nWe typically respond within minutes!";
}

interface Message { id: string; text: string; isUser: boolean; timestamp: Date; }

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "👋 Hello! I'm the Grant Support Assistant. How can I help you today? Choose a quick question below or type your own.", isUser: false, timestamp: new Date() },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [showQuick, setShowQuick] = useState(true);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { if (!open) { setTimeout(() => { setUnread(1); }, 4000); } }, []);

  const send = (text: string) => {
    if (!text.trim()) return;
    setShowQuick(false);
    setUnread(0);
    const userMsg: Message = { id: Date.now().toString(), text, isUser: true, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setThinking(true);
    setTimeout(() => {
      const reply = getBotReply(text);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: reply, isUser: false, timestamp: new Date() }]);
      setThinking(false);
    }, 800 + Math.random() * 600);
  };

  const quickReplies = FAQ.slice(0, 6).map(f => f.q);

  return (
    <>
      {/* Floating button */}
      <button onClick={() => { setOpen(true); setUnread(0); }}
        className={`fixed bottom-20 right-4 z-40 w-14 h-14 bg-gradient-to-br from-cyan-600 to-teal-600 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform ${open ? 'hidden' : 'flex'}`}>
        <MessageCircle className="w-6 h-6 text-white" />
        {unread > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-black animate-ping-once">{unread}</span>}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-80 sm:w-96 flex flex-col bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-scale-in" style={{ maxHeight: '520px' }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-700 to-teal-700 p-4 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-2xl flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-black text-white text-sm">Grant Assistant</p>
                <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /><p className="text-white/70 text-[10px]">Online · Typically replies instantly</p></div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-white/20 rounded-xl"><X className="w-4 h-4 text-white" /></button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}>
                {!msg.isUser && <div className="w-7 h-7 bg-gradient-to-br from-cyan-600 to-teal-600 rounded-xl flex items-center justify-center mr-2 flex-shrink-0 mt-0.5"><Bot className="w-3.5 h-3.5 text-white" /></div>}
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${msg.isUser ? 'bg-gradient-to-br from-cyan-600 to-teal-600 text-white rounded-br-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-bl-sm'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex justify-start">
                <div className="w-7 h-7 bg-gradient-to-br from-cyan-600 to-teal-600 rounded-xl flex items-center justify-center mr-2 flex-shrink-0"><Bot className="w-3.5 h-3.5 text-white" /></div>
                <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1.5 items-center h-4"><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} /><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} /><div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} /></div>
                </div>
              </div>
            )}
            {showQuick && (
              <div className="space-y-2 mt-2">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wide">Quick Questions</p>
                {quickReplies.map((q, i) => (
                  <button key={i} onClick={() => send(q)} className="block w-full text-left text-xs bg-slate-50 dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 border border-slate-200 dark:border-slate-700 hover:border-cyan-300 text-slate-700 dark:text-slate-300 rounded-xl px-3 py-2 transition-colors">{q}</button>
                ))}
              </div>
            )}
            {/* Contact buttons */}
            <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-3 mt-2">
              <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold mb-2">Live Support</p>
              <div className="space-y-1.5">
                <a href="https://wa.me/19040403574" target="_blank" className="flex items-center gap-2 text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-xl hover:bg-green-100 transition-colors"><Phone className="w-3.5 h-3.5" />WhatsApp +19040403574</a>
                <a href="https://t.me/Dev000000001" target="_blank" className="flex items-center gap-2 text-xs text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-xl hover:bg-blue-100 transition-colors"><Send className="w-3.5 h-3.5" />Telegram Support</a>
                <a href="mailto:grant@gmail.com" className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-2 rounded-xl hover:bg-slate-200 transition-colors"><Mail className="w-3.5 h-3.5" />Email Support</a>
              </div>
            </div>
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-slate-100 dark:border-slate-700 flex-shrink-0">
            <div className="flex gap-2">
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send(input)} placeholder="Type your question..."
                className="flex-1 h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-cyan-500 dark:text-white" />
              <button onClick={() => send(input)} disabled={!input.trim() || thinking} className="w-10 h-10 bg-gradient-to-br from-cyan-600 to-teal-600 rounded-xl flex items-center justify-center disabled:opacity-50 hover:scale-105 transition-transform flex-shrink-0">
                {thinking ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Send className="w-4 h-4 text-white" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
