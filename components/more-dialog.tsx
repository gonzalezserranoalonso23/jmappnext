'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { navigation, navigationGroups } from '@/components/app-navigation';
import { useUiStore } from '@/lib/ui-store';

export function MoreDialog({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const dark = useUiStore((state) => state.theme === 'dark');
  const surface = dark ? 'bg-[#080808] text-[#f4f4f4]' : 'bg-white text-[#111]';
  const muted = dark ? 'text-[#929292]' : 'text-[#666]';
  const goTo = (href: Route) => router.push(href);
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
      <Dialog.Content
        className={`fixed bottom-0 left-1/2 z-50 w-full max-w-lg -translate-x-1/2 rounded-t-lg border border-[#442124] p-5 shadow-[0_9px_22px_rgba(85,20,24,.16)] ${surface}`}
      >
        <div className="flex items-center justify-between">
          <Dialog.Title className="text-lg font-semibold">Más opciones</Dialog.Title>
          <Dialog.Close
            aria-label="Cerrar"
            className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`}
          >
            <X size={17} />
          </Dialog.Close>
        </div>
        <nav aria-label="Más opciones de navegación" className="mt-5 grid min-w-0 gap-1">
          <p className={`px-3 pt-2 text-xs font-semibold uppercase tracking-wide ${muted}`}>
            Operación
          </p>
          {navigation.slice(4).map(({ label, href, icon: Icon }) => (
            <Dialog.Close key={href} asChild>
              <button
                type="button"
                onClick={() => goTo(href)}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-base font-medium ${muted} hover:bg-[#281416] hover:text-white`}
              >
                <Icon size={18} />
                {label}
              </button>
            </Dialog.Close>
          ))}
          {isAdmin &&
            navigationGroups.map((group) => (
              <div key={group.label} className="grid gap-1">
                <p className={`px-3 pt-2 text-xs font-semibold uppercase tracking-wide ${muted}`}>
                  {group.label}
                </p>
                {group.items.map(({ label, href, icon: Icon }) => (
                  <Dialog.Close key={href} asChild>
                    <button
                      type="button"
                      onClick={() => goTo(href)}
                      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-base font-medium ${muted} hover:bg-[#281416] hover:text-white`}
                    >
                      <Icon size={18} />
                      {label}
                    </button>
                  </Dialog.Close>
                ))}
              </div>
            ))}
        </nav>
        <Dialog.Close
          className={`mt-4 w-full rounded-md px-3 py-2 text-sm font-medium ${muted} hover:text-[#d71920]`}
        >
          Cerrar
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
