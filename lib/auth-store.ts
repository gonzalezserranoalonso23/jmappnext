'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { jwtDecode } from 'jwt-decode';

export type SessionUser = {
  id: string;
  fullName: string;
  username: string;
  isAdmin: boolean;
};

type AuthState = {
  token: string | null;
  user: SessionUser | null;
  setSession: (session: { token: string; user: SessionUser }) => void;
  validateStoredSession: () => void;
  clearSession: () => void;
};

type TokenClaims = SessionUser & { exp?: number };

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: ({ token, user: _user }) => {
        try {
          const claims = jwtDecode<TokenClaims>(token);
          if (!claims.exp || claims.exp * 1000 <= Date.now())
            return set({ token: null, user: null });
          set({
            token,
            user: {
              id: claims.id,
              fullName: claims.fullName,
              username: claims.username,
              isAdmin: claims.isAdmin,
            },
          });
        } catch {
          set({ token: null, user: null });
        }
      },
      validateStoredSession: () => {
        const { token } = useAuthStore.getState();
        if (!token) return;
        try {
          const claims = jwtDecode<TokenClaims>(token);
          if (!claims.exp || claims.exp * 1000 <= Date.now())
            return set({ token: null, user: null });
          set({
            user: {
              id: claims.id,
              fullName: claims.fullName,
              username: claims.username,
              isAdmin: claims.isAdmin,
            },
          });
        } catch {
          set({ token: null, user: null });
        }
      },
      clearSession: () => set({ token: null, user: null }),
    }),
    {
      name: 'jm-control-panel-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);
