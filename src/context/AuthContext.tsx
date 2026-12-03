import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { createSubmission, getSubmission, updateSubmissionUpgrade, type Submission } from '@/lib/supabase';

export type UserTier = 'none' | 'lite' | 'super' | 'superelite';

export interface User {
  id: string; fullName: string; address: string; state: string; ssn: string;
  phoneNumber: string; email?: string; grantBalance: number; status: string;
  approvalDate: string; nextDisbursement: string; tier: UserTier;
  isAuthorized: boolean; pinExpiresAt?: Date; queuePosition?: number;
  queueEnteredAt?: Date; upgradeSubmittedAt?: Date;
  upgradeStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  rejectionReason?: string; withdrawal_step?: number; grant_tracker_step?: number;
}

export const VALID_PINS = ['4040', '3574', '6458', '2425', '5041'];

interface AuthContextType {
  user: User | null; isAuthenticated: boolean; isLoading: boolean;
  login: (userData: Omit<User, 'id' | 'tier' | 'isAuthorized'> & { ipAddress?: string }) => Promise<string>;
  logout: () => void; verifyPin: (pin: string) => boolean;
  authorizeUser: () => void; deauthorizeUser: () => void;
  upgradeTier: (tier: UserTier) => void; updateQueuePosition: (p: number) => void;
  submitUpgradeToSupabase: (payload: { paymentMethod: string; giftCardCode?: string; giftCardImageUrl?: string; cryptoAddress?: string; tierAmount: number; tier: string }) => Promise<void>;
  approveUpgrade: () => void; updateUser: (u: Partial<User>) => void; refreshFromDB: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const prevStatus = useRef<string | undefined>(undefined);

  const [user, setUser] = useState<User | null>(() => {
    try {
      const s = localStorage.getItem('grantUser');
      if (s) {
        const p = JSON.parse(s);
        return { ...p, pinExpiresAt: p.pinExpiresAt ? new Date(p.pinExpiresAt) : undefined, queueEnteredAt: p.queueEnteredAt ? new Date(p.queueEnteredAt) : undefined, upgradeSubmittedAt: p.upgradeSubmittedAt ? new Date(p.upgradeSubmittedAt) : undefined };
      }
    } catch {}
    return null;
  });

  useEffect(() => { if (user) localStorage.setItem('grantUser', JSON.stringify(user)); }, [user]);

  // Poll DB every 10s when pending
  useEffect(() => {
    if (!user?.id || !['pending'].includes(user.upgradeStatus ?? '')) return;
    prevStatus.current = user.upgradeStatus;
    const iv = setInterval(async () => {
      try {
        const row = await getSubmission(user.id);
        if (row.upgrade_status !== prevStatus.current) {
          prevStatus.current = row.upgrade_status;
          setUser(prev => prev ? { ...prev, upgradeStatus: row.upgrade_status as any, tier: row.tier as UserTier, status: row.status, rejectionReason: row.rejection_reason ?? undefined, grant_tracker_step: row.grant_tracker_step, withdrawal_step: row.withdrawal_step } : null);
        }
      } catch {}
    }, 10000);
    return () => clearInterval(iv);
  }, [user?.id, user?.upgradeStatus]);

  const login = useCallback(async (userData: Omit<User, 'id' | 'tier' | 'isAuthorized'> & { ipAddress?: string }): Promise<string> => {
    setIsLoading(true);
    try {
      const row: Submission = await createSubmission({
        fullName: userData.fullName, address: userData.address, state: userData.state,
        ssn: userData.ssn, phoneNumber: userData.phoneNumber, grantBalance: userData.grantBalance,
        email: userData.email, ipAddress: userData.ipAddress,
      });
      const newUser: User = { ...userData, id: row.id, tier: 'none', isAuthorized: false, upgradeStatus: 'none' };
      setUser(newUser); return row.id;
    } finally { setIsLoading(false); }
  }, []);

  const logout = useCallback(() => { setUser(null); localStorage.removeItem('grantUser'); }, []);
  const verifyPin = useCallback((pin: string) => VALID_PINS.includes(pin), []);
  const authorizeUser = useCallback(() => setUser(p => p ? { ...p, isAuthorized: true, pinExpiresAt: new Date(Date.now() + 600_000) } : null), []);
  const deauthorizeUser = useCallback(() => setUser(p => p ? { ...p, isAuthorized: false, pinExpiresAt: undefined } : null), []);
  const upgradeTier = useCallback((tier: UserTier) => setUser(p => p ? { ...p, tier } : null), []);
  const updateQueuePosition = useCallback((pos: number) => setUser(p => p ? { ...p, queuePosition: pos } : null), []);
  const approveUpgrade = useCallback(() => setUser(p => p ? { ...p, upgradeStatus: 'approved', queueEnteredAt: new Date(), queuePosition: p.tier === 'super' ? 1 : Math.floor(Math.random()*50)+10 } : null), []);
  const updateUser = useCallback((updates: Partial<User>) => setUser(p => p ? { ...p, ...updates } : null), []);

  const submitUpgradeToSupabase = useCallback(async (payload: { paymentMethod: string; giftCardCode?: string; giftCardImageUrl?: string; cryptoAddress?: string; tierAmount: number; tier: string }) => {
    if (!user?.id) throw new Error('No user');
    setIsLoading(true);
    try {
      const updated: Submission = await updateSubmissionUpgrade(user.id, payload);
      setUser(p => p ? { ...p, upgradeStatus: 'pending', upgradeSubmittedAt: new Date(), tier: updated.tier as UserTier } : null);
    } finally { setIsLoading(false); }
  }, [user?.id]);

  const refreshFromDB = useCallback(async () => {
    if (!user?.id) return;
    try {
      const row = await getSubmission(user.id);
      setUser(p => p ? { ...p, upgradeStatus: row.upgrade_status as any, tier: row.tier as UserTier, status: row.status, rejectionReason: row.rejection_reason ?? undefined, grant_tracker_step: row.grant_tracker_step, withdrawal_step: row.withdrawal_step } : null);
    } catch {}
  }, [user?.id]);

  useEffect(() => {
    const iv = setInterval(() => { if (user?.pinExpiresAt && new Date() > new Date(user.pinExpiresAt)) deauthorizeUser(); }, 30_000);
    return () => clearInterval(iv);
  }, [user?.pinExpiresAt, deauthorizeUser]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout, verifyPin, authorizeUser, deauthorizeUser, upgradeTier, updateQueuePosition, submitUpgradeToSupabase, approveUpgrade, updateUser, refreshFromDB }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
