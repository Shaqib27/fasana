'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, AuthResponse } from '@/types/user';
import { api } from '@/services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  signup: (credentials: { email: string; password: string }) => Promise<void>;
  loginAnonymous: () => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  loginWithStoredToken: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  login: async () => { },
  signup: async () => { },
  loginAnonymous: async () => { },
  logout: () => { },
  refreshUser: async () => { },
  loginWithStoredToken: () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /* ───────────────────────────── */
  /* Restore auth on page refresh */
  /* ───────────────────────────── */

  useEffect(() => {

    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('auth_user');

    if (storedToken) {
      setToken(storedToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('auth_user');
      }
    }

    // ✅ ADD: auto refresh user from backend (keeps stats updated)
    if (storedToken) {
      refreshUser();
    }

    setIsLoading(false);

  }, []);

  /* ───────────────────────────── */
  /* Save token + user */
  /* ───────────────────────────── */

  const persist = (newToken: string, newUser: User) => {

    localStorage.setItem('auth_token', newToken);
    localStorage.setItem('auth_user', JSON.stringify(newUser));

    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

    setToken(newToken);
    setUser(newUser);
  };

  /* ───────────────────────────── */
  /* Email Login */
  /* ───────────────────────────── */

  const login = async ({ email, password }: { email: string; password: string }) => {

    setIsLoading(true);

    try {

      const res = await api.post<AuthResponse>(
        '/api/auth/login',
        { email, password }
      );

      persist(res.data.token, res.data.user);

    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /* ───────────────────────────── */
  /* Email Signup */
  /* ───────────────────────────── */

  const signup = async ({ email, password }: { email: string; password: string }) => {

    setIsLoading(true);

    try {

      const res = await api.post<AuthResponse>(
        '/api/auth/signup',
        { email, password }
      );

      persist(res.data.token, res.data.user);

    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /* ───────────────────────────── */
  /* Anonymous Login */
  /* ───────────────────────────── */

  const loginAnonymous = async () => {

    setIsLoading(true);

    try {

      const res = await api.post<AuthResponse>(
        '/api/auth/anonymous-login'
      );

      persist(res.data.token, res.data.user);

    } finally {
      setIsLoading(false);
    }
  };

  /* ───────────────────────────── */
  /* Logout */
  /* ───────────────────────────── */

  const logout = () => {

    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');

    delete api.defaults.headers.common['Authorization'];

    setToken(null);
    setUser(null);
  };

  /* ───────────────────────────── */
  /* Refresh user */
  /* ───────────────────────────── */

  const refreshUser = async () => {
    try {
      const res = await api.get('/api/auth/me');

      setUser(res.data);
      localStorage.setItem('auth_user', JSON.stringify(res.data));

    } catch (err) {
      console.error("Failed to refresh user", err);

      // ✅ ADD: auto logout if token invalid
      logout();
    }
  };

  /* ───────────────────────────── */
  /* Restore manually */
  /* ───────────────────────────── */

  const loginWithStoredToken = () => {
    const token = localStorage.getItem("auth_token");
    const user = localStorage.getItem("auth_user");

    if (token && user) {
      setToken(token);
      setUser(JSON.parse(user));

      // ✅ ADD: ensure fresh data
      refreshUser();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        signup,
        loginAnonymous,
        logout,
        refreshUser,
        loginWithStoredToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);