import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, ApiError, getToken, setToken } from '../services/api';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { name: string; email: string; password: string; experienceLevel?: string }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshUser = async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setAuthError(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api.get<{ user: User }>('/auth/me');
      setUser(data.user);
      setAuthError(null);
    } catch (err) {
      // Only clear stored JWT on explicit authentication/authorization rejection.
      // Transient network blips or server restarts should not unexpectedly log users out.
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setToken(null);
        setUser(null);
        setAuthError(null);
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Unable to verify your session right now. Please retry.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await api.post<{ token: string; user: User }>('/auth/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    if (!data?.token || !data?.user) {
      throw new ApiError('Unexpected authentication response from server.', 500);
    }
    setToken(data.token);
    setUser(data.user);
    setAuthError(null);
    return data.user;
  };

  const register = async (payload: { name: string; email: string; password: string; experienceLevel?: string }) => {
    const data = await api.post<{ token: string; user: User }>('/auth/register', {
      ...payload,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
    });
    if (!data?.token || !data?.user) {
      throw new ApiError('Unexpected registration response from server.', 500);
    }
    setToken(data.token);
    setUser(data.user);
    setAuthError(null);
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAuthError(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, authError, login, register, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
