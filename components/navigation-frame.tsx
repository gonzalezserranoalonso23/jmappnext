'use client';

import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useUiStore } from '@/lib/ui-store';
import { DesktopNavigation } from '@/components/desktop-navigation';
import { BottomNav } from '@/components/bottom-nav';
import { UserAvatar } from '@/components/user-avatar';
import { useRequiredAuth } from '@/lib/use-required-auth';

export function NavigationFrame({
  children,
  adminOnly = false,
}: {
  children: ReactNode;
  adminOnly?: boolean;
}) {
  const { theme, toggleTheme } = useUiStore();
  const { ready, user } = useRequiredAuth();
  const router = useRouter();
  const dark = theme === 'dark';
  useEffect(() => {
    if (ready && user && adminOnly && !user.isAdmin) router.replace('/');
  }, [adminOnly, ready, router, user]);
  if (!ready || !user || (adminOnly && !user.isAdmin)) return null;
  const muted = dark ? 'text-[#929292]' : 'text-[#666]';
  return (
    <div
      className={`${dark ? 'bg-[#080808] text-[#f4f4f4]' : 'bg-white text-[#111]'} min-h-screen`}
    >
      <nav
        aria-label="Navegación principal"
        className={`app-nav fixed left-0 right-0 top-0 z-50 border-b ${dark ? 'border-[#262626] bg-[#080808]/95' : 'border-[#e5e5e5] bg-white/95'} backdrop-blur-md`}
      >
        <div className="mx-auto w-full max-w-[1760px] px-3 sm:px-6 xl:px-8">
          <div className="flex h-14 min-w-0 items-center gap-2 xl:h-16 xl:gap-3">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 rounded-sm text-lg font-bold"
            >
              <img
                src="/logo.svg"
                alt="JM"
                width="44"
                height="44"
                className="h-11 w-11 shrink-0 rounded-md"
              />
              <span className="sr-only 2xl:not-sr-only 2xl:inline">JM Control Panel</span>
            </Link>
            <DesktopNavigation />
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={toggleTheme}
                className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`}
                aria-label="Cambiar tema"
              >
                {dark ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <UserAvatar dark={dark} />
            </div>
          </div>
        </div>
      </nav>
      <main className="app-page-scroll m-3 min-h-screen overflow-x-hidden border-2 border-[#d71920] p-3 pb-[var(--app-tab-height)] pt-[var(--app-nav-height)] sm:m-6 sm:p-6 sm:pt-[var(--app-nav-height)]">
        {children}
      </main>
      <BottomNav dark={dark} />
    </div>
  );
}
