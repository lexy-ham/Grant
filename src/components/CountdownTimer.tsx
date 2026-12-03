import React, { useState, useEffect } from 'react';
import { useTime } from '@/context/TimeContext';

interface CountdownTimerProps {
  targetDate: Date;
  onExpire?: () => void;
  format?: 'compact' | 'full';
  className?: string;
  showLabels?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({
  targetDate,
  onExpire,
  format = 'full',
  className = '',
  showLabels = true,
}) => {
  const { currentTime } = useTime();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = targetDate.getTime() - currentTime.getTime();
      
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        onExpire?.();
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    };

    calculateTimeLeft();
  }, [currentTime, targetDate, onExpire]);

  const pad = (num: number) => num.toString().padStart(2, '0');

  if (format === 'compact') {
    return (
      <span className={`font-mono ${className}`}>
        {timeLeft.days > 0 && `${timeLeft.days}d `}
        {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
      </span>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {timeLeft.days > 0 && (
        <div className="flex flex-col items-center">
          <span className="text-2xl font-bold">{pad(timeLeft.days)}</span>
          {showLabels && <span className="text-xs text-slate-500">Days</span>}
        </div>
      )}
      <div className="flex flex-col items-center">
        <span className="text-2xl font-bold">{pad(timeLeft.hours)}</span>
        {showLabels && <span className="text-xs text-slate-500">Hours</span>}
      </div>
      <span className="text-2xl font-bold">:</span>
      <div className="flex flex-col items-center">
        <span className="text-2xl font-bold">{pad(timeLeft.minutes)}</span>
        {showLabels && <span className="text-xs text-slate-500">Minutes</span>}
      </div>
      <span className="text-2xl font-bold">:</span>
      <div className="flex flex-col items-center">
        <span className="text-2xl font-bold">{pad(timeLeft.seconds)}</span>
        {showLabels && <span className="text-xs text-slate-500">Seconds</span>}
      </div>
    </div>
  );
};

export default CountdownTimer;
