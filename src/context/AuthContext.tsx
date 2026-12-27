import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getAdminToken, setAdminToken } from '@/lib/api';
import type { AdminUser } from '@/types';

interface AuthContextValue {
  admin: AdminUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    api
      .getAdminMe()
      .then((res) => setAdmin(res.admin))
      .catch(() => {
        setAdminToken(null);
        setAdmin(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    const res = await api.loginAdmin(email, password);
    setAdminToken(res.token);
    setAdmin(res.admin);
  };

  const logout = (): void => {
    setAdminToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
