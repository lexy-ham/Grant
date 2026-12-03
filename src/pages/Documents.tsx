import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, CheckCircle, Clock, XCircle, FileText, Shield, AlertCircle, Eye } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { uploadGiftCardImage } from '@/lib/supabase';

const DOC_SLOTS = [
  { id: 'id-front', label: 'Government ID — Front', desc: "Driver's License, Passport, or State ID (front side)", icon: '🪪', required: true },
  { id: 'id-back', label: 'Government ID — Back', desc: 'Back side of your government-issued ID', icon: '🔄', required: true },
  { id: 'proof-address', label: 'Proof of Address', desc: 'Utility bill, bank statement, or lease agreement (dated within 90 days)', icon: '🏠', required: true },
  { id: 'ssn-card', label: 'Social Security Card', desc: 'SSN card — accelerates identity verification', icon: '🔐', required: false },
  { id: 'income', label: 'Income Verification', desc: 'Recent pay stub, tax return, or benefit letter', icon: '💼', required: false },
  { id: 'extra', label: 'Supporting Document', desc: 'Any additional document supporting your application', icon: '📎', required: false },
];

interface UploadedDoc { url: string; name: string; status: 'pending' | 'verified' | 'rejected'; size: string; preview?: string; }

export default function Documents() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [docs, setDocs] = useState<Record<string, UploadedDoc>>({});
  const [uploading, setUploading] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);

  const requiredUploaded = DOC_SLOTS.filter(s => s.required).every(s => docs[s.id]);

  const handleUpload = async (slotId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    if (file.size > 5 * 1024 * 1024) { setErrors(prev => ({ ...prev, [slotId]: 'Max 5MB' })); return; }
    setErrors(prev => ({ ...prev, [slotId]: '' }));
    setUploading(slotId);

    let preview: string | undefined;
    if (file.type.startsWith('image/')) {
      const r = new FileReader();
      preview = await new Promise(res => { r.onloadend = () => res(r.result as string); r.readAsDataURL(file); });
    }

    try {
      const url = await uploadGiftCardImage(file, `${user.id}-${slotId}`);
      const size = file.size < 1024 * 1024 ? `${Math.round(file.size / 1024)}KB` : `${(file.size / 1024 / 1024).toFixed(1)}MB`;
      setDocs(prev => ({ ...prev, [slotId]: { url, name: file.name, status: 'pending', size, preview } }));
    } catch { setErrors(prev => ({ ...prev, [slotId]: 'Upload failed. Try again.' })); }
    finally { setUploading(null); }
  };

  const uploaded = Object.keys(docs).length;

  return (
    <div className="min-h-screen pb-28 page-bg">
      {/* Preview modal */}
      {previewSrc && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setPreviewSrc(null)}>
          <img src={previewSrc} className="max-w-full max-h-full rounded-2xl shadow-2xl" alt="Preview" />
          <button className="absolute top-4 right-4 text-white/70 hover:text-white text-sm bg-white/10 px-3 py-1.5 rounded-xl">✕ Close</button>
        </div>
      )}

      <div className="max-w-md mx-auto px-4 pt-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5 animate-fade-up">
          <button onClick={() => navigate('/dashboard')} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Document Center</h1>
            <p className="text-xs text-slate-400 dark:text-slate-500">Upload verification documents</p>
          </div>
        </div>

        {/* Progress */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 mb-5 shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-up delay-100">
          <div className="flex justify-between text-xs mb-2">
            <span className="font-bold text-slate-700 dark:text-slate-300">{uploaded} of {DOC_SLOTS.length} uploaded</span>
            <span className={`font-black ${requiredUploaded ? 'text-emerald-600' : 'text-amber-600'}`}>{requiredUploaded ? '✅ Required complete' : '⚠️ Required pending'}</span>
          </div>
          <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full transition-all duration-500" style={{ width: `${(uploaded / DOC_SLOTS.length) * 100}%` }} />
          </div>
        </div>

        {/* Info banner */}
        <div className="flex items-start gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-2xl p-4 mb-5 animate-fade-up delay-150">
          <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-blue-800 dark:text-blue-200 text-xs font-bold mb-0.5">256-bit Encrypted Storage</p>
            <p className="text-blue-700 dark:text-blue-300 text-xs leading-relaxed">Documents are encrypted and only accessible by authorized admin reviewers. Uploading documents significantly increases your approval speed.</p>
          </div>
        </div>

        {/* Document slots */}
        <div className="space-y-3">
          {DOC_SLOTS.map((slot, i) => {
            const doc = docs[slot.id];
            const isUploading = uploading === slot.id;
            return (
              <div key={slot.id} className={`bg-white dark:bg-slate-800 rounded-3xl shadow-sm border dark:border-slate-700 overflow-hidden animate-fade-up`}
                style={{ animationDelay: `${0.2 + i * 0.05}s` }}
                {...(doc ? { className: `bg-white dark:bg-slate-800 rounded-3xl shadow-sm border-2 dark:border-slate-700 overflow-hidden animate-fade-up ${doc.status === 'verified' ? 'border-emerald-300 dark:border-emerald-700' : doc.status === 'rejected' ? 'border-red-300 dark:border-red-700' : 'border-amber-300 dark:border-amber-600'}` } : { className: `bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-up` })}>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-2xl flex items-center justify-center text-lg">{slot.icon}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-black text-slate-800 dark:text-white text-sm">{slot.label}</p>
                          {slot.required && <span className="text-[9px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-black uppercase">Required</span>}
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{slot.desc}</p>
                      </div>
                    </div>
                    {doc && (
                      <span className={`flex-shrink-0 text-xs px-2 py-1 rounded-xl font-black ${doc.status === 'verified' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : doc.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                        {doc.status === 'verified' ? '✓ Verified' : doc.status === 'rejected' ? '✗ Rejected' : '⏳ Review'}
                      </span>
                    )}
                  </div>

                  {doc ? (
                    <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-3">
                      {doc.preview && (
                        <button onClick={() => setPreviewSrc(doc.preview!)} className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-600">
                          <img src={doc.preview} className="w-full h-full object-cover" alt="" />
                        </button>
                      )}
                      {!doc.preview && <div className="w-12 h-12 bg-slate-200 dark:bg-slate-600 rounded-xl flex items-center justify-center flex-shrink-0"><FileText className="w-5 h-5 text-slate-400" /></div>}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{doc.name}</p>
                        <p className="text-[10px] text-slate-400">{doc.size} · Uploaded</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        {doc.preview && <button onClick={() => setPreviewSrc(doc.preview!)} className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl"><Eye className="w-3.5 h-3.5 text-blue-600" /></button>}
                        <label className="cursor-pointer text-xs text-cyan-700 dark:text-cyan-400 font-bold bg-cyan-50 dark:bg-cyan-900/20 px-2 py-1.5 rounded-xl hover:bg-cyan-100 transition-colors">
                          Replace <input type="file" className="hidden" accept="image/*,.pdf" onChange={e => handleUpload(slot.id, e)} />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <label className={`flex items-center justify-center gap-3 w-full h-16 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${isUploading ? 'border-cyan-400 bg-cyan-50 dark:bg-cyan-900/10' : 'border-slate-200 dark:border-slate-600 hover:border-cyan-300 dark:hover:border-cyan-600 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                      {isUploading
                        ? <><div className="w-5 h-5 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin" /><span className="text-sm text-cyan-600 font-semibold">Uploading...</span></>
                        : <><Upload className="w-4 h-4 text-slate-400" /><span className="text-sm text-slate-500 dark:text-slate-400">Click to upload · JPG, PNG, PDF</span></>}
                      <input type="file" className="hidden" accept="image/*,.pdf" onChange={e => handleUpload(slot.id, e)} disabled={uploading !== null} />
                    </label>
                  )}

                  {errors[slot.id] && (
                    <div className="flex items-center gap-1.5 mt-2 text-red-500 text-xs">
                      <AlertCircle className="w-3.5 h-3.5" />{errors[slot.id]}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {requiredUploaded && (
          <div className="mt-5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-2xl p-4 text-center animate-fade-up">
            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="font-black text-emerald-800 dark:text-emerald-300">All required documents uploaded!</p>
            <p className="text-emerald-700 dark:text-emerald-400 text-xs mt-1">Your documents are under review. This speeds up your grant approval.</p>
          </div>
        )}
      </div>
    </div>
  );
}
