import { useState, useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function PushNotificationPrompt() {
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('pushDismissed') === 'yes');

  // Show soft prompt 3 seconds after landing on dashboard
  useEffect(() => {
    if (!user || dismissed) return;
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission === 'granted' || Notification.permission === 'denied') return;
    const t = setTimeout(() => setShow(true), 3000);
    return () => clearTimeout(t);
  }, [user, dismissed]);

  const handleAllow = async () => {
    setShow(false);
    try {
      // Register service worker
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      // Request permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;

      // Subscribe to push (VAPID key placeholder — replace with real key for production)
      const VAPID_PUBLIC_KEY = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDkBnE5KAOyWgZvH1pPZ9wMCKXpFvpVJMeP3kc7ZQXO0';
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });

      // Save subscription to Supabase
      if (user?.id) {
        const json = sub.toJSON();
        await supabase.from('push_subscriptions').insert({
          submission_id: user.id,
          endpoint: sub.endpoint,
          p256dh: json.keys?.p256dh ?? '',
          auth: json.keys?.auth ?? '',
          active: true,
        });
      }

      localStorage.setItem('pushGranted', 'yes');
    } catch (err) {
      console.warn('Push subscription failed:', err);
    }
  };

  const handleDismiss = () => {
    setShow(false);
    setDismissed(true);
    localStorage.setItem('pushDismissed', 'yes');
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-24 left-4 right-4 z-50 md:left-auto md:right-6 md:max-w-sm animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-cyan-700" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-slate-800 dark:text-white text-sm">Enable Notifications</p>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 leading-relaxed">Get instant alerts when your payment is approved or rejected — even when the tab is closed.</p>
            <div className="flex gap-2 mt-3">
              <button onClick={handleAllow}
                className="flex-1 bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs py-2 rounded-xl transition-colors">
                Allow
              </button>
              <button onClick={handleDismiss}
                className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 font-bold text-xs py-2 rounded-xl transition-colors">
                Maybe Later
              </button>
            </div>
          </div>
          <button onClick={handleDismiss} className="p-1 hover:bg-slate-100 rounded-lg flex-shrink-0">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Helper to convert VAPID key
function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map(c => c.charCodeAt(0))).buffer;
}
