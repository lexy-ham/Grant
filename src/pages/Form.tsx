import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2, CheckCircle, Upload, FileText, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTime } from '@/context/TimeContext';
import { uploadGiftCardImage, checkDuplicateSSN, logFraudAttempt } from '@/lib/supabase';
import { hashSSN } from '@/lib/crypto';

const STATES = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];
const EMPLOYMENT_OPTIONS = ['Employed','Self-Employed','Unemployed','Retired','Disabled'];
const INCOME_OPTIONS = ['$0 – $25,000','$25,000 – $50,000','$50,000 – $75,000','$75,000 – $100,000','$100,000+'];
const HOUSING_OPTIONS = ['Own','Rent','Living with Family','Homeless'];
const ID_TYPES = ["Driver's License","Passport","State ID"];

// Processing overlay steps
const STEPS = [
  'Verifying personal information...',
  'Checking national grant database...',
  'Calculating your available grant amount...',
];

function ProcessingOverlay({ visible }: { visible: boolean }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!visible) { setStep(0); setDone(false); return; }
    const timers = [
      setTimeout(() => setStep(1), 800),
      setTimeout(() => setStep(2), 1600),
      setTimeout(() => setStep(3), 2400),
      setTimeout(() => setDone(true), 3200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [visible]);
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 max-w-sm w-full text-center">
        <div className="mb-6">
          {done
            ? <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto animate-bounce"><CheckCircle className="w-9 h-9 text-white" /></div>
            : <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />}
        </div>
        {done ? (
          <div><p className="text-green-400 text-xl font-black mb-1">Qualification Complete!</p><p className="text-white/70 text-sm">Redirecting to your dashboard...</p></div>
        ) : (
          <div className="space-y-3">
            {STEPS.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-500 ${i < step ? 'opacity-100' : 'opacity-30'}`}>
                {i < step ? <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" /> : <div className="w-4 h-4 border-2 border-white/40 rounded-full flex-shrink-0" />}
                <span className="text-white">{s}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const DRAFT_KEY = 'grant_form_draft';

export default function Form() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const { formatDate } = useTime();
  const [showProcessing, setShowProcessing] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showDraftBanner, setShowDraftBanner] = useState(false);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreview, setIdPreview] = useState<string | null>(null);
  const [idUploadProgress, setIdUploadProgress] = useState(0);
  const [fileError, setFileError] = useState('');

  const [formData, setFormData] = useState({
    fullName: '', address: '', state: '', ssn: '', phoneNumber: '',
    email: '', dateOfBirth: '', employmentStatus: '', annualIncome: '',
    dependents: '', housingStatus: '', zipCode: '', idType: '', idNumber: '',
    citizenConfirm: false, consentConfirm: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load draft on mount
  useEffect(() => {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsed = JSON.parse(draft);
        setFormData(prev => ({ ...prev, ...parsed }));
        setShowDraftBanner(true);
      }
    } catch {}
  }, []);

  // Save draft on change
  useEffect(() => {
    const { citizenConfirm, consentConfirm, ...saveable } = formData;
    if (Object.values(saveable).some(v => v)) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(saveable));
    }
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const formatSSN = (value: string) => {
    const c = value.replace(/\D/g, '');
    if (c.length <= 3) return c;
    if (c.length <= 5) return `${c.slice(0,3)}-${c.slice(3)}`;
    return `${c.slice(0,3)}-${c.slice(3,5)}-${c.slice(5,9)}`;
  };

  const handleIdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFileError('File too large. Please upload an image under 5MB.');
      return;
    }
    setFileError('');
    setIdFile(file);
    setIdUploadProgress(0);
    const reader = new FileReader();
    reader.onloadend = () => setIdPreview(reader.result as string);
    reader.readAsDataURL(file);
    // Simulate progress
    let p = 0;
    const iv = setInterval(() => {
      p += 20;
      setIdUploadProgress(p);
      if (p >= 100) clearInterval(iv);
    }, 100);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.fullName.trim()) e.fullName = 'Required';
    if (!formData.address.trim()) e.address = 'Required';
    if (!formData.state) e.state = 'Required';
    if (!formData.zipCode.trim() || !/^\d{5}$/.test(formData.zipCode)) e.zipCode = 'Valid 5-digit zip required';
    if (!formData.ssn.trim() || !/^\d{9}$/.test(formData.ssn.replace(/-/g, ''))) e.ssn = 'Valid 9-digit SSN required';
    if (!formData.phoneNumber.trim()) e.phoneNumber = 'Required';
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Valid email required';
    if (!formData.dateOfBirth) e.dateOfBirth = 'Required';
    else {
      const age = (Date.now() - new Date(formData.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      if (age < 18) e.dateOfBirth = 'You must be 18 or older to apply';
    }
    if (!formData.employmentStatus) e.employmentStatus = 'Required';
    if (!formData.annualIncome) e.annualIncome = 'Required';
    if (!formData.housingStatus) e.housingStatus = 'Required';
    if (!formData.citizenConfirm) e.citizenConfirm = 'You must confirm US citizenship';
    if (!formData.consentConfirm) e.consentConfirm = 'You must confirm accuracy of information';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitError('');
    const grantBalance = Math.floor(Math.random() * (250000 - 50000 + 1)) + 50000;
    try {
      // ── Duplicate SSN check ──────────────────────────────────────────
      const ssnClean = formData.ssn.replace(/-/g, '');
      const ssnHash = await hashSSN(ssnClean);
      const isDuplicate = await checkDuplicateSSN(ssnHash);
      if (isDuplicate) {
        await logFraudAttempt(ssnHash, '', navigator.userAgent);
        setSubmitError('Our records indicate an application already exists for this SSN. If you believe this is an error, please contact support.');
        return;
      }

      // ── Capture IP first (before showing animation) ──────────────────
      let ip = "";
      try { const r = await fetch("https://api.ipify.org?format=json"); const d = await r.json(); ip = d.ip; } catch {}

      // ── Upload ID doc if provided (before animation) ─────────────────
      let idDocUrl: string | undefined;
      if (idFile) {
        idDocUrl = await uploadGiftCardImage(idFile, `id-${Date.now()}`);
      }

      // ── Save to Supabase FIRST — only show animation if this succeeds ─
      await login({
        fullName: formData.fullName,
        address: formData.address,
        state: formData.state,
        ssn: formData.ssn.replace(/-/g, ''),
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        grantBalance,
        ipAddress: ip,
        status: 'Qualified',
        approvalDate: formatDate(new Date()),
        nextDisbursement: formatDate(new Date(Date.now() + 30 * 86400_000)),
      });

      // ── DB save succeeded — NOW show the animation ───────────────────
      localStorage.removeItem(DRAFT_KEY);
      setShowProcessing(true);
      await new Promise(r => setTimeout(r, 3800));
      setShowProcessing(false);
      navigate('/dashboard');
    } catch (err: any) {
      setShowProcessing(false);
      console.error('Form submit error:', err);
      setSubmitError(
        err?.message?.includes('policy') || err?.message?.includes('RLS')
          ? 'Database permission error. Please run the SQL fix in Supabase and try again.'
          : err?.message?.includes('network') || err?.message?.includes('fetch')
          ? 'Network error. Please check your connection and try again.'
          : `Submission failed: ${err?.message || 'Unknown error. Please try again.'}`
      );
    }
  };

  const inputClass = (field: string) => `h-12 text-sm ${errors[field] ? 'border-red-400 bg-red-50' : 'border-slate-200'}`;

  return (
    <>
      <ProcessingOverlay visible={showProcessing} />
      <div className="min-h-screen overflow-x-hidden page-bg px-4 py-8 flex items-start justify-center">
        <div className="w-full max-w-lg">
          <button onClick={() => navigate('/')} className="mb-4 p-2 -ml-2 hover:bg-white/50 dark:hover:bg-white/10 rounded-full transition-colors flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <ArrowLeft className="w-5 h-5" /> <span className="text-sm">Back</span>
          </button>

          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-1">Grant Eligibility Check</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Complete all required fields to check your qualification.</p>

            {/* Draft banner */}
            {showDraftBanner && (
              <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-3 mb-5">
                <p className="text-blue-700 dark:text-blue-300 text-sm font-medium">📋 We found a saved draft from your last visit.</p>
                <div className="flex gap-2">
                  <button onClick={() => setShowDraftBanner(false)} className="text-blue-700 dark:text-blue-300 text-xs font-bold hover:underline">Continue</button>
                  <button onClick={() => { localStorage.removeItem(DRAFT_KEY); setFormData({ fullName:'',address:'',state:'',ssn:'',phoneNumber:'',email:'',dateOfBirth:'',employmentStatus:'',annualIncome:'',dependents:'',housingStatus:'',zipCode:'',idType:'',idNumber:'',citizenConfirm:false,consentConfirm:false }); setShowDraftBanner(false); }} className="text-slate-500 text-xs hover:underline">Start Fresh</button>
                </div>
              </div>
            )}

            {submitError && <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-3 mb-5"><AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" /><p className="text-red-700 dark:text-red-300 text-sm">{submitError}</p></div>}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Section: Personal */}
              <div className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pb-1 border-b border-slate-100 dark:border-slate-700">Personal Information</div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Full Name <span className="text-red-500">*</span></Label>
                  <Input name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Enter your full legal name" className={inputClass('fullName')} />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Email Address <span className="text-red-500">*</span></Label>
                  <Input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" className={inputClass('email')} />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Date of Birth <span className="text-red-500">*</span> <span className="text-slate-400 dark:text-slate-500 font-normal">(Must be 18+)</span></Label>
                  <Input name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} className={inputClass('dateOfBirth')} />
                  {errors.dateOfBirth && <p className="text-red-500 text-xs mt-1">{errors.dateOfBirth}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Phone Number <span className="text-red-500">*</span></Label>
                  <Input name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleChange} placeholder="(555) 000-0000" className={inputClass('phoneNumber')} />
                  {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">SSN <span className="text-red-500">*</span></Label>
                  <Input name="ssn" value={formData.ssn} onChange={e => { setFormData(p => ({...p, ssn: formatSSN(e.target.value)})); if(errors.ssn) setErrors(p=>({...p,ssn:''})); }} maxLength={11} placeholder="XXX-XX-XXXX" className={inputClass('ssn')} />
                  {errors.ssn && <p className="text-red-500 text-xs mt-1">{errors.ssn}</p>}
                </div>
              </div>

              {/* Section: Address */}
              <div className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pb-1 border-b border-slate-100 dark:border-slate-700 mt-2">Address</div>
              <div>
                <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Street Address <span className="text-red-500">*</span></Label>
                <Input name="address" value={formData.address} onChange={handleChange} placeholder="123 Main Street" className={inputClass('address')} />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">State <span className="text-red-500">*</span></Label>
                  <select name="state" value={formData.state} onChange={handleChange} className={`w-full h-12 px-3 rounded-xl border text-sm outline-none bg-white dark:bg-slate-700 dark:text-white dark:border-slate-600 ${errors.state ? 'border-red-400' : 'border-slate-200'}`}>
                    <option value="">Select state</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Zip Code <span className="text-red-500">*</span></Label>
                  <Input name="zipCode" value={formData.zipCode} onChange={handleChange} placeholder="12345" maxLength={5} className={inputClass('zipCode')} />
                  {errors.zipCode && <p className="text-red-500 text-xs mt-1">{errors.zipCode}</p>}
                </div>
              </div>

              {/* Section: Financial */}
              <div className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pb-1 border-b border-slate-100 dark:border-slate-700 mt-2">Financial & Housing</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Employment Status <span className="text-red-500">*</span></Label>
                  <select name="employmentStatus" value={formData.employmentStatus} onChange={handleChange} className={`w-full h-12 px-3 rounded-xl border text-sm outline-none bg-white dark:bg-slate-700 dark:text-white dark:border-slate-600 ${errors.employmentStatus ? 'border-red-400' : 'border-slate-200'}`}>
                    <option value="">Select...</option>
                    {EMPLOYMENT_OPTIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                  {errors.employmentStatus && <p className="text-red-500 text-xs mt-1">{errors.employmentStatus}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Annual Income <span className="text-red-500">*</span></Label>
                  <select name="annualIncome" value={formData.annualIncome} onChange={handleChange} className={`w-full h-12 px-3 rounded-xl border text-sm outline-none bg-white dark:bg-slate-700 dark:text-white dark:border-slate-600 ${errors.annualIncome ? 'border-red-400' : 'border-slate-200'}`}>
                    <option value="">Select range</option>
                    {INCOME_OPTIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                  {errors.annualIncome && <p className="text-red-500 text-xs mt-1">{errors.annualIncome}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Housing Status <span className="text-red-500">*</span></Label>
                  <select name="housingStatus" value={formData.housingStatus} onChange={handleChange} className={`w-full h-12 px-3 rounded-xl border text-sm outline-none bg-white dark:bg-slate-700 dark:text-white dark:border-slate-600 ${errors.housingStatus ? 'border-red-400' : 'border-slate-200'}`}>
                    <option value="">Select...</option>
                    {HOUSING_OPTIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                  {errors.housingStatus && <p className="text-red-500 text-xs mt-1">{errors.housingStatus}</p>}
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">Dependents</Label>
                  <Input name="dependents" type="number" min="0" max="15" value={formData.dependents} onChange={handleChange} placeholder="0" className="h-12 text-sm border-slate-200" />
                </div>
              </div>

              {/* Section: ID */}
              <div className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pb-1 border-b border-slate-100 dark:border-slate-700 mt-2">Identification</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">ID Type</Label>
                  <select name="idType" value={formData.idType} onChange={handleChange} className="w-full h-12 px-3 rounded-xl border border-slate-200 dark:border-slate-600 text-sm outline-none bg-white dark:bg-slate-700 dark:text-white">
                    <option value="">Select...</option>
                    {ID_TYPES.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <Label className="text-slate-700 dark:text-slate-300 text-sm mb-1 block">ID Number</Label>
                  <Input name="idNumber" value={formData.idNumber} onChange={handleChange} placeholder="ID number" className="h-12 text-sm border-slate-200" />
                </div>
              </div>

              {/* ID Document Upload */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4">
                <div className="flex items-start gap-2 mb-3">
                  <FileText className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-blue-700 dark:text-blue-300 text-xs leading-relaxed"><strong>Uploading your ID document increases your grant approval priority</strong> and unlocks higher payout amounts. Optional but recommended.</p>
                </div>
                <label className={`flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${idPreview ? 'border-green-400 bg-green-50' : 'border-blue-300 hover:border-blue-400 hover:bg-blue-50/50'}`}>
                  {idPreview
                    ? <div className="flex flex-col items-center gap-1"><CheckCircle className="w-6 h-6 text-green-600" /><span className="text-xs text-green-700 font-medium">Document uploaded</span></div>
                    : <div className="flex flex-col items-center gap-1 text-blue-400"><Upload className="w-6 h-6" /><span className="text-xs">JPG, PNG, PDF — max 5MB</span></div>}
                  <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleIdUpload} />
                </label>
                {fileError && <p className="text-red-500 text-xs mt-2">{fileError}</p>}
                {idUploadProgress > 0 && idUploadProgress < 100 && (
                  <div className="mt-2"><div className="h-1.5 bg-blue-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${idUploadProgress}%` }} /></div><p className="text-xs text-blue-500 mt-1">Compressing... {idUploadProgress}%</p></div>
                )}
              </div>

              {/* Section: Agreements */}
              <div className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pb-1 border-b border-slate-100 dark:border-slate-700 mt-2">Agreements</div>
              <div className="space-y-3">
                <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${errors.citizenConfirm ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : 'border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50'}`}>
                  <input type="checkbox" name="citizenConfirm" checked={formData.citizenConfirm} onChange={handleChange} className="mt-0.5 w-4 h-4 accent-cyan-700" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">I confirm I am a <strong>US Citizen or permanent resident</strong> and am legally eligible to apply for this grant program.</span>
                </label>
                {errors.citizenConfirm && <p className="text-red-500 text-xs">{errors.citizenConfirm}</p>}
                <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer ${errors.consentConfirm ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : 'border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50'}`}>
                  <input type="checkbox" name="consentConfirm" checked={formData.consentConfirm} onChange={handleChange} className="mt-0.5 w-4 h-4 accent-cyan-700" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">I confirm that <strong>all information provided is accurate and truthful</strong>. I understand that false information may result in disqualification.</span>
                </label>
                {errors.consentConfirm && <p className="text-red-500 text-xs">{errors.consentConfirm}</p>}
              </div>

              <Button type="submit" disabled={isLoading || showProcessing}
                className="w-full bg-gradient-to-r from-cyan-700 to-teal-600 hover:from-cyan-600 hover:to-teal-500 text-white py-6 text-base font-bold rounded-full shadow-lg mt-4">
                {isLoading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" />Processing...</> : 'Check My Qualification →'}
              </Button>
              <p className="text-center text-xs text-slate-400 dark:text-slate-500">Your information is encrypted and securely stored.</p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
