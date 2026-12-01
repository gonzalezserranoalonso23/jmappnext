"use client";

import { useAuthStore } from "@/lib/auth-store";

export function UserAvatar({ dark = false }: { dark?: boolean }) {
  const username = useAuthStore((state) => state.user?.username);
  if (!username) return null;
  const initials = username.trim().slice(0, 2).toUpperCase();
  return <span className={`ml-2 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${dark ? "bg-white text-black" : "bg-black text-white"}`} aria-label={`Usuario ${username || "actual"}`}>{initials}</span>;
}
