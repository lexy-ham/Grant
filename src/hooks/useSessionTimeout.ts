import { useEffect, useRef, useState } from 'react';

export function useSessionTimeout(onTimeout: () => void, minutes = 15) {
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warningTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const reset = () => {
    if (showWarning) return;
    if (timer.current) clearTimeout(timer.current);
    if (warningTimer.current) clearTimeout(warningTimer.current);
    // Warning at 14 min
    warningTimer.current = setTimeout(() => {
      setShowWarning(true);
      setCountdown(60);
      countdownInterval.current = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) { clearInterval(countdownInterval.current!); onTimeout(); return 0; }
          return c - 1;
        });
      }, 1000);
    }, (minutes - 1) * 60 * 1000);
    // Hard logout at 15 min
    timer.current = setTimeout(onTimeout, minutes * 60 * 1000);
  };

  const stayLoggedIn = () => {
    setShowWarning(false);
    if (countdownInterval.current) clearInterval(countdownInterval.current);
    reset();
  };

  useEffect(() => {
    reset();
    const events = ['mousemove','keydown','touchstart','scroll'];
    const handler = () => { if (!showWarning) reset(); };
    events.forEach(e => window.addEventListener(e, handler, { passive: true }));
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (warningTimer.current) clearTimeout(warningTimer.current);
      if (countdownInterval.current) clearInterval(countdownInterval.current);
      events.forEach(e => window.removeEventListener(e, handler));
    };
  }, [showWarning]);

  return { showWarning, countdown, stayLoggedIn };
}
