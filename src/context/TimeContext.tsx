import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface TimeContextType {
  currentTime: Date;
  timezone: string;
  dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY';
  timeFormat: '12-hour' | '24-hour';
  setTimezone: (tz: string) => void;
  setDateFormat: (format: 'MM/DD/YYYY' | 'DD/MM/YYYY') => void;
  setTimeFormat: (format: '12-hour' | '24-hour') => void;
  formatDate: (date: Date) => string;
  formatTime: (date: Date) => string;
  formatDateTime: (date: Date) => string;
  getRelativeTime: (date: Date) => string;
  getGreeting: () => string;
}

const TimeContext = createContext<TimeContextType | undefined>(undefined);

export const TimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [timezone, setTimezone] = useState<string>(() => {
    return localStorage.getItem('userTimezone') || Intl.DateTimeFormat().resolvedOptions().timeZone;
  });
  const [dateFormat, setDateFormatState] = useState<'MM/DD/YYYY' | 'DD/MM/YYYY'>(() => {
    return (localStorage.getItem('dateFormat') as 'MM/DD/YYYY' | 'DD/MM/YYYY') || 'MM/DD/YYYY';
  });
  const [timeFormat, setTimeFormatState] = useState<'12-hour' | '24-hour'>(() => {
    return (localStorage.getItem('timeFormat') as '12-hour' | '24-hour') || '12-hour';
  });

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const setDateFormat = useCallback((format: 'MM/DD/YYYY' | 'DD/MM/YYYY') => {
    setDateFormatState(format);
    localStorage.setItem('dateFormat', format);
  }, []);

  const setTimeFormat = useCallback((format: '12-hour' | '24-hour') => {
    setTimeFormatState(format);
    localStorage.setItem('timeFormat', format);
  }, []);

  const handleSetTimezone = useCallback((tz: string) => {
    setTimezone(tz);
    localStorage.setItem('userTimezone', tz);
  }, []);

  const formatDate = useCallback((date: Date): string => {
    const options: Intl.DateTimeFormatOptions = {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    };
    const formatter = new Intl.DateTimeFormat('en-US', options);
    const parts = formatter.formatToParts(date);
    const month = parts.find(p => p.type === 'month')?.value || '';
    const day = parts.find(p => p.type === 'day')?.value || '';
    const year = parts.find(p => p.type === 'year')?.value || '';
    
    if (dateFormat === 'MM/DD/YYYY') {
      return `${month}/${day}/${year}`;
    }
    return `${day}/${month}/${year}`;
  }, [timezone, dateFormat]);

  const formatTime = useCallback((date: Date): string => {
    const options: Intl.DateTimeFormatOptions = {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: timeFormat === '12-hour',
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }, [timezone, timeFormat]);

  const formatDateTime = useCallback((date: Date): string => {
    return `${formatDate(date)} ${formatTime(date)}`;
  }, [formatDate, formatTime]);

  const getRelativeTime = useCallback((date: Date): string => {
    const now = currentTime;
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return formatDate(date);
  }, [currentTime, formatDate]);

  const getGreeting = useCallback((): string => {
    const hour = parseInt(
      new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        hour12: false,
      }).format(currentTime)
    );

    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, [currentTime, timezone]);

  return (
    <TimeContext.Provider
      value={{
        currentTime,
        timezone,
        dateFormat,
        timeFormat,
        setTimezone: handleSetTimezone,
        setDateFormat,
        setTimeFormat,
        formatDate,
        formatTime,
        formatDateTime,
        getRelativeTime,
        getGreeting,
      }}
    >
      {children}
    </TimeContext.Provider>
  );
};

export const useTime = () => {
  const context = useContext(TimeContext);
  if (!context) {
    throw new Error('useTime must be used within a TimeProvider');
  }
  return context;
};
