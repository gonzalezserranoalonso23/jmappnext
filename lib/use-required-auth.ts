'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useAuthStore } from '@/lib/auth-store';

export function useRequiredAuth() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const validate = () => {
      useAuthStore.getState().validateStoredSession();
      setReady(true);
    };

    if (useAuthStore.persist.hasHydrated()) {
      validate();
      return;
    }

    return useAuthStore.persist.onFinishHydration(validate);
  }, []);

  useEffect(() => {
    if (!ready || !token) return;

    try {
      const { exp } = jwtDecode<{ exp?: number }>(token);
      const remaining = exp ? exp * 1000 - Date.now() : 0;
      const timeout = window.setTimeout(
        () => {
          useAuthStore.getState().validateStoredSession();
        },
        Math.max(remaining, 0),
      );
      return () => window.clearTimeout(timeout);
    } catch {
      useAuthStore.getState().clearSession();
    }
  }, [ready, token]);

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, router, user]);

  return { ready, user };
}
