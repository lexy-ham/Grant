import React, { useState, useRef, useEffect } from 'react';
import { X, Lock, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTime } from '@/context/TimeContext';
import CountdownTimer from './CountdownTimer';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onContactService: () => void;
}

const PinModal: React.FC<PinModalProps> = ({ isOpen, onClose, onSuccess, onContactService }) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockExpiresAt, setLockExpiresAt] = useState<Date | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { verifyPin, authorizeUser, user } = useAuth();
  const { formatTime: _formatTime } = useTime();

  useEffect(() => {
    if (isOpen) {
      setPin(['', '', '', '']);
      setError('');
      inputRefs.current[0]?.focus();
    }
  }, [isOpen]);

  const handleChange = (index: number, value: string) => {
    if (isLocked) return;
    if (!/^\d*$/.test(value)) return;
    
    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError('');

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = () => {
    if (isLocked) return;
    
    const pinString = pin.join('');
    if (pinString.length !== 4) {
      setError('Please enter all 4 digits');
      return;
    }

    if (verifyPin(pinString)) {
      authorizeUser();
      onSuccess();
      setPin(['', '', '', '']);
      setAttempts(0);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setError('Incorrect Authorization');
      setPin(['', '', '', '']);
      inputRefs.current[0]?.focus();

      if (newAttempts >= 3) {
        setIsLocked(true);
        const lockTime = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes lock
        setLockExpiresAt(lockTime);
      }
    }
  };

  const handleUnlock = () => {
    setIsLocked(false);
    setLockExpiresAt(null);
    setAttempts(0);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-slate-500" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-cyan-700" />
          </div>
          <h3 className="text-xl font-semibold text-slate-800">Withdraw Authorization</h3>
          <p className="text-slate-600 mt-1">Enter your 4-digit PIN to proceed</p>
        </div>

        {isLocked && lockExpiresAt ? (
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-amber-600 mb-4">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Too many failed attempts</span>
            </div>
            <p className="text-slate-600 mb-4">Please try again in:</p>
            <CountdownTimer 
              targetDate={lockExpiresAt} 
              onExpire={handleUnlock}
              className="justify-center mb-6"
            />
            <button
              onClick={onContactService}
              className="text-cyan-700 hover:text-cyan-800 text-sm font-medium"
            >
              Contact customer service for help
            </button>
          </div>
        ) : (
          <>
            {/* PIN Inputs */}
            <div className="flex justify-center gap-3 mb-6">
              {pin.map((digit, index) => (
                <input
                  key={index}
                  ref={el => { inputRefs.current[index] = el; }}
                  type="password"
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  maxLength={1}
                  className={`w-14 h-16 text-3xl text-center border-2 rounded-xl font-bold transition-colors ${
                    error 
                      ? 'border-red-500 bg-red-50' 
                      : 'border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200'
                  }`}
                  disabled={isLocked}
                />
              ))}
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-red-600 mb-4">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            {user?.pinExpiresAt && (
              <div className="text-center mb-4">
                <p className="text-xs text-slate-500 mb-1">Authorization expires in:</p>
                <CountdownTimer 
                  targetDate={new Date(user.pinExpiresAt)} 
                  format="compact"
                  className="text-sm text-amber-600 font-medium"
                />
              </div>
            )}

            <button 
              onClick={handleSubmit}
              disabled={pin.join('').length !== 4 || isLocked}
              className="w-full bg-cyan-700 hover:bg-cyan-800 disabled:bg-slate-300 text-white py-4 rounded-full font-medium mb-4 transition-colors"
            >
              Submit PIN
            </button>

            <div className="text-center">
              <button 
                onClick={onContactService}
                className="text-cyan-700 hover:text-cyan-800 text-sm font-medium"
              >
                Contact customer service
              </button>
              <p className="text-xs text-slate-500 mt-2">
                If you don't have a PIN, please contact customer service
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-center gap-2 text-slate-400">
                <Shield className="w-4 h-4" />
                <span className="text-xs">Secure 256-bit encryption</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PinModal;
