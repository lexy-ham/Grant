import { supabase } from './supabase';

const VAPID_PUBLIC_KEY = 'BMEl-tU8JXzGPcpFWEqBp7rEgmNGkLm3J-YNTjHrVsWxKcAlFn_9rEDJcW1K-_pVFpOxOB6L0h_GVh5QbZxGYQU';
// Note: Replace with your real VAPID public key from Supabase Edge Function secrets

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map(c => c.charCodeAt(0))).buffer;
}

export async function registerPushNotifications(submissionId: string): Promise<boolean> {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;

    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return false;

    const subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });

    const sub = subscription.toJSON();
    await supabase.from('push_subscriptions').upsert({
      submission_id: submissionId,
      endpoint: sub.endpoint,
      p256dh: sub.keys?.p256dh,
      auth: sub.keys?.auth,
      active: true,
    }, { onConflict: 'endpoint' });

    return true;
  } catch (err) {
    console.error('Push registration failed:', err);
    return false;
  }
}

export async function unregisterPushNotifications(): Promise<void> {
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    if (!reg) return;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await supabase.from('push_subscriptions')
        .update({ active: false }).eq('endpoint', sub.endpoint);
      await sub.unsubscribe();
    }
  } catch {}
}

export function isPushSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}
