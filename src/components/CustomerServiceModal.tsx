import React from 'react';
import { X, MessageCircle, Mail, Send, Phone } from 'lucide-react';

interface CustomerServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgradeClick?: () => void;
}

const CustomerServiceModal: React.FC<CustomerServiceModalProps> = ({ isOpen, onClose, onUpgradeClick }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 p-1 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-5 h-5 text-slate-500" />
        </button>
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-cyan-700" />
          </div>
          <h3 className="text-xl font-semibold text-slate-800">Grant Support</h3>
          <p className="text-slate-500 text-sm mt-1">Health & Community Grant Program</p>
        </div>

        <div className="space-y-3">
          <button onClick={() => window.open('https://wa.me/19040403574', '_blank')}
            className="w-full flex items-center gap-3 p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors">
            <Phone className="w-5 h-5" />
            <div className="text-left">
              <p className="font-medium text-sm">WhatsApp</p>
              <p className="text-xs opacity-80">+19040403574</p>
            </div>
          </button>
          <button onClick={() => window.open('https://t.me/Dev0000000001', '_blank')}
            className="w-full flex items-center gap-3 p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors">
            <Send className="w-5 h-5" />
            <div className="text-left">
              <p className="font-medium text-sm">Telegram</p>
              <p className="text-xs opacity-80">t.me/Dev0000000001</p>
            </div>
          </button>
          <button onClick={() => window.open('mailto:grant@gmail.com', '_blank')}
            className="w-full flex items-center gap-3 p-3 bg-slate-700 hover:bg-slate-800 text-white rounded-xl transition-colors">
            <Mail className="w-5 h-5" />
            <div className="text-left">
              <p className="font-medium text-sm">Email</p>
              <p className="text-xs opacity-80">grant@gmail.com</p>
            </div>
          </button>
        </div>

        {onUpgradeClick && (
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <button onClick={onUpgradeClick} className="text-cyan-700 hover:text-cyan-800 text-sm font-medium">
              I want to upgrade my account →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerServiceModal;
