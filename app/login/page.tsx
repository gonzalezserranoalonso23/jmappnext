'use client';

import axios from 'axios';
import { LogIn } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/lib/auth-store';

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post<{
        token: string;
        user: { id: string; fullName: string; username: string; isAdmin: boolean };
      }>('/api/auth/login', { username, password });
      setSession(data);
      toast.success(`Bienvenido, ${data.user.fullName}`);
      router.replace('/');
    } catch (error: unknown) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.error || 'Credenciales inválidas'
          : 'No se pudo iniciar sesión',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page grid min-h-screen place-items-center bg-black px-4 text-[#f4f4f4]">
      <section className="w-full max-w-md rounded-lg border border-[#262626] bg-black p-6 shadow-xl sm:p-8">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="JM" width="44" height="44" className="h-11 w-11 rounded-md" />
          <div>
            <p className="text-sm text-[#929292]">JM Control Panel</p>
            <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
          </div>
        </div>
        <p className="mt-6 text-sm text-[#929292]">Ingresa tus credenciales para continuar.</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="text-sm font-medium">
            Usuario
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
              className="mt-2 h-11 w-full rounded-md border border-[#262626] bg-black px-3 text-sm outline-none focus:border-[#d71920]"
            />
          </label>
          <label className="text-sm font-medium">
            Contraseña
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
              required
              className="mt-2 h-11 w-full rounded-md border border-[#262626] bg-black px-3 text-sm outline-none focus:border-[#d71920]"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-11 items-center justify-center gap-2 rounded-md bg-[#d71920] text-sm font-medium text-white hover:bg-[#a9141a] disabled:cursor-wait disabled:opacity-60"
          >
            <LogIn size={16} />
            {loading ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </section>
    </main>
  );
}
