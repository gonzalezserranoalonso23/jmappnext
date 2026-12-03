'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { useAuthStore } from '@/lib/auth-store';

type Profile = {
  user: {
    fullName: string;
    username: string;
    isAdmin: boolean;
  };
  schedules: {
    id: string;
    dayOfWeek: number;
    entryTime: string;
    exitTime: string;
  }[];
};

const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

type UserAvatarProps = {
  dark?: boolean;
};

export function UserAvatar({ dark = false }: UserAvatarProps) {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open || !user?.id) return undefined;

    const controller = new AbortController();
    setError(false);
    setProfile(null);

    api
      .get<Profile>('/api/auth/me', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });

    return () => controller.abort();
  }, [open, user?.id]);

  if (!user) return null;

  const current = profile?.user ?? user;
  const initials = user.username.trim().slice(0, 2).toUpperCase();
  const muted = dark ? 'text-[#aaa]' : 'text-[#666]';

  const handleLogout = () => {
    setOpen(false);
    setProfile(null);
    clearSession();
    router.replace('/login');
  };

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={`ml-2 grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#d71920] focus-visible:ring-offset-2 ${dark ? 'bg-white text-black' : 'bg-black text-white'}`}
          aria-label={`Abrir perfil de ${user.username}`}
        >
          {initials}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          collisionPadding={12}
          className={`z-[100] max-h-[var(--radix-dropdown-menu-content-available-height)] w-80 max-w-[calc(100vw-24px)] overflow-y-auto rounded-lg border p-4 shadow-xl ${dark ? 'border-[#262626] bg-[#111] text-white' : 'border-[#e5e5e5] bg-white text-[#111]'}`}
        >
          <DropdownMenu.Label className="break-words text-base font-semibold">
            {current.fullName}
          </DropdownMenu.Label>
          <p className={`mt-1 break-words text-sm ${muted}`}>@{current.username}</p>
          <p className={`mt-1 text-xs ${muted}`}>{current.isAdmin ? 'Administrador' : 'Usuario'}</p>
          <DropdownMenu.Separator
            className={`my-4 h-px ${dark ? 'bg-[#262626]' : 'bg-[#e5e5e5]'}`}
          />
          <section aria-label="Horario del usuario" aria-live="polite">
            <h2 className="mb-2 text-sm font-semibold">Mi horario</h2>
            {error ? (
              <p role="alert" className={`text-sm ${muted}`}>
                No se pudo cargar tu horario. Vuelve a abrir el menú para reintentar.
              </p>
            ) : !profile ? (
              <p className={`text-sm ${muted}`}>Cargando horario…</p>
            ) : profile.schedules.length ? (
              <ul className="space-y-2">
                {profile.schedules.map((schedule) => (
                  <li key={schedule.id} className="flex justify-between gap-4 text-sm">
                    <span>{days[schedule.dayOfWeek]}</span>
                    <span className={`tabular-nums ${muted}`}>
                      {schedule.entryTime.slice(0, 5)} – {schedule.exitTime.slice(0, 5)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={`text-sm ${muted}`}>Sin horario asignado.</p>
            )}
          </section>
          <DropdownMenu.Separator
            className={`my-4 h-px ${dark ? 'bg-[#262626]' : 'bg-[#e5e5e5]'}`}
          />
          <DropdownMenu.Item
            onSelect={handleLogout}
            className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#d71920] outline-none data-[highlighted]:bg-[#d71920] data-[highlighted]:text-white"
          >
            <LogOut size={16} />
            Cerrar sesión
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
