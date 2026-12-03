import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Wallet, Building2, Bitcoin, Landmark, Smartphone, ChevronRight, X } from 'lucide-react';
import { useTime } from '@/context/TimeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface WithdrawalMethod {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  processingTime: string;
  color: string;
  fields: { label: string; placeholder: string; key: string }[];
}

const methods: WithdrawalMethod[] = [
  {
    id: 'paypal', name: 'PayPal', icon: Wallet,
    description: 'Fast and secure online payments', processingTime: '1-2 business days', color: 'bg-blue-500',
    fields: [{ label: 'PayPal Email', placeholder: 'your@email.com', key: 'email' }],
  },
  {
    id: 'cashapp', name: 'Cash App', icon: Smartphone,
    description: 'Instant mobile payments', processingTime: 'Instant', color: 'bg-green-500',
    fields: [{ label: 'Cash App $Cashtag', placeholder: '$yourcashtag', key: 'cashtag' }],
  },
  {
    id: 'bank', name: 'Bank Transfer', icon: Building2,
    description: 'Direct deposit to your bank', processingTime: '2-3 business days', color: 'bg-slate-600',
    fields: [
      { label: 'Bank Name', placeholder: 'e.g. Chase, Wells Fargo', key: 'bankName' },
      { label: 'Account Number', placeholder: 'Your account number', key: 'accountNumber' },
      { label: 'Routing Number', placeholder: 'Your routing number', key: 'routingNumber' },
      { label: 'Account Holder Name', placeholder: 'Full name on account', key: 'holderName' },
    ],
  },
  {
    id: 'crypto', name: 'Cryptocurrency', icon: Bitcoin,
    description: 'Bitcoin, Ethereum, Solana & more', processingTime: '10-60 minutes', color: 'bg-orange-500',
    fields: [
      { label: 'Wallet Address', placeholder: 'Your crypto wallet address', key: 'walletAddress' },
      { label: 'Network / Coin', placeholder: 'e.g. BTC, ETH, SOL', key: 'network' },
    ],
  },
  {
    id: 'wallet', name: 'Digital Wallet', icon: Wallet,
    description: 'Apple Pay, Google Pay, Samsung Pay', processingTime: 'Instant', color: 'bg-purple-500',
    fields: [{ label: 'Wallet ID / Phone', placeholder: 'Phone or wallet email', key: 'walletId' }],
  },
  {
    id: 'wire', name: 'Wire Transfer', icon: Landmark,
    description: 'International wire transfer', processingTime: '3-5 business days', color: 'bg-cyan-600',
    fields: [
      { label: 'Bank Name', placeholder: 'Bank name', key: 'bankName' },
      { label: 'SWIFT / BIC Code', placeholder: 'e.g. CHASUS33', key: 'swift' },
      { label: 'IBAN / Account Number', placeholder: 'Your IBAN', key: 'iban' },
      { label: 'Account Holder Name', placeholder: 'Full name', key: 'holderName' },
      { label: 'Country', placeholder: 'Your country', key: 'country' },
    ],
  },
];

const MethodSelection: React.FC = () => {
  const navigate = useNavigate();
  const { formatDateTime, currentTime } = useTime();
  const [selectedMethod, setSelectedMethod] = useState<WithdrawalMethod | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleMethodClick = (method: WithdrawalMethod) => {
    setSelectedMethod(method);
    setFormValues({});
    setErrors({});
  };

  const handleFieldChange = (key: string, value: string) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const handleProceed = () => {
    if (!selectedMethod) return;
    const newErrors: Record<string, string> = {};
    selectedMethod.fields.forEach(f => {
      if (!formValues[f.key]?.trim()) newErrors[f.key] = `${f.label} is required`;
    });
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    navigate(`/withdrawal/${selectedMethod.id}`);
  };

  return (
    <div className="min-h-screen px-4 py-6 md:py-8 overflow-x-hidden page-bg pb-28">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/dashboard')} className="p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:scale-105 transition-transform">
            <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          </button>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Select Withdrawal Method</h1>
        </div>

        <div className="bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-700 rounded-2xl p-3 mb-6">
          <p className="text-xs text-cyan-700 dark:text-cyan-300">Request initiated: {formatDateTime(currentTime)}</p>
        </div>

        <div className="space-y-3 mb-4">
          {methods.map((method) => (
            <button key={method.id} onClick={() => handleMethodClick(method)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl shadow-sm transition-all text-left border-2 ${selectedMethod?.id === method.id ? 'border-cyan-500 bg-cyan-50' : 'bg-white border-transparent hover:border-slate-200 hover:shadow-md'}`}>
              <div className={`w-12 h-12 ${method.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <method.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">{method.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{method.description}</p>
                <p className="text-xs text-cyan-600 mt-0.5">Processing: {method.processingTime}</p>
              </div>
              <ChevronRight className={`w-5 h-5 transition-colors ${selectedMethod?.id === method.id ? 'text-cyan-600' : 'text-slate-300'}`} />
            </button>
          ))}
        </div>

        {/* Account details form */}
        {selectedMethod && (
          <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-cyan-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">{selectedMethod.name} Details</h3>
              <button onClick={() => setSelectedMethod(null)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              {selectedMethod.fields.map(field => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{field.label} <span className="text-red-500">*</span></label>
                  <Input
                    value={formValues[field.key] || ''}
                    onChange={e => handleFieldChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className={`h-11 ${errors[field.key] ? 'border-red-400' : ''}`}
                  />
                  {errors[field.key] && <p className="text-xs text-red-500 mt-1">{errors[field.key]}</p>}
                </div>
              ))}
            </div>
            <Button onClick={handleProceed} className="w-full mt-5 bg-cyan-700 hover:bg-cyan-800 text-white py-3 rounded-full font-medium">
              Proceed to Withdrawal
            </Button>
          </div>
        )}

        <div className="p-4 bg-amber-50 rounded-xl">
          <p className="text-sm text-amber-800">
            <strong>Note:</strong> All withdrawals are subject to verification. Processing times may vary.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MethodSelection;
