import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMe, loginSession, logoutSession } from '../lib/session';
import { getToken } from '../lib/authStorage';
import { AuthProfile } from '../types';

type AuthContextValue = {
  loading: boolean;
  profile: AuthProfile | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<AuthProfile | null>(null);

  const refreshProfile = async () => {
    try {
      const me = await fetchMe();
      setProfile(me);
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    const init = async () => {
      const token = await getToken();
      if (token) {
        await refreshProfile();
      }
      setLoading(false);
    };

    init();
  }, []);

  const value = useMemo(
    () => ({
      loading,
      profile,
      login: async (email: string, password: string) => {
        const result = await loginSession(email, password);
        setProfile(result.profile);
      },
      logout: async () => {
        await logoutSession();
        setProfile(null);
      },
      refreshProfile,
    }),
    [loading, profile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}