'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function AutoLogin() {
  const { loginWithStoredToken, token, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !token) {
      loginWithStoredToken();
    }
  }, [isLoading, token]);

  return null;
}