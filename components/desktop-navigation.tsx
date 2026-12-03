'use client';

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { navigation, navigationGroups, type NavigationGroup } from '@/components/app-navigation';
import { useAuthStore } from '@/lib/auth-store';

function NavigationDropdown({ group }: { group: NavigationGroup }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const Icon = group.icon;
  const active = group.items.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`relative inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2 text-sm font-medium transition-colors hover:bg-[#281416] hover:text-white 2xl:px-2.5 ${open || active ? 'bg-[#fff0f1] text-[#d71920] dark:bg-[#281416] dark:text-[#ff5b64]' : 'text-[#666]'}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{group.label}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-[60] mt-1 min-w-44 rounded-md border border-[#e5e5e5] bg-white p-1 text-[#111] shadow-lg dark:border-[#442124] dark:bg-[#111] dark:text-[#f4f4f4]">
          {group.items.map(({ label, href, icon: ItemIcon }) => {
            const itemActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors hover:bg-[#fff0f1] hover:text-[#b8202a] dark:hover:bg-[#281416] dark:hover:text-[#ff5b64] ${itemActive ? 'bg-[#fff0f1] text-[#b8202a] dark:bg-[#281416] dark:text-[#ff5b64]' : 'text-[#666] dark:text-[#929292]'}`}
              >
                <ItemIcon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DesktopNavigation() {
  const pathname = usePathname();
  const isAdmin = useAuthStore((state) => state.user?.isAdmin === true);
  return (
    <div className="hidden min-w-0 flex-1 items-center justify-evenly gap-1 overflow-visible xl:flex">
      {navigation.map(({ label, href, icon: Icon }) => {
        const active = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`relative inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2 text-sm transition-colors hover:bg-[#281416] hover:text-white 2xl:px-2.5 ${active ? "bg-[#fff0f1] font-semibold text-[#d71920] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#d71920] after:content-[''] dark:bg-[#281416] dark:text-[#ff5b64]" : 'text-[#666]'}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </Link>
        );
      })}
      {isAdmin &&
        navigationGroups.map((group) => <NavigationDropdown key={group.label} group={group} />)}
    </div>
  );
}
