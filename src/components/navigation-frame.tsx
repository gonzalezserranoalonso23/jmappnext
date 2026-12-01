"use client";

import Link from "next/link";
import { Bell, Moon, Sun } from "lucide-react";
import { useUiStore } from "@/lib/ui-store";
import { DesktopNavigation } from "@/components/desktop-navigation";
import { BottomNav } from "@/components/bottom-nav";

export function NavigationFrame({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useUiStore();
  const dark = theme === "dark";
  const muted = dark ? "text-[#929292]" : "text-[#666]";
  return <div className={`${dark ? "bg-[#080808] text-[#f4f4f4]" : "bg-white text-[#111]"} min-h-screen`}><nav aria-label="Navegación principal" className={`app-nav fixed left-0 right-0 top-0 z-50 border-b ${dark ? "border-[#262626] bg-[#080808]/95" : "border-[#e5e5e5] bg-white/95"} backdrop-blur-md`}><div className="mx-auto w-full max-w-[1760px] px-3 sm:px-6 xl:px-8"><div className="flex h-14 min-w-0 items-center gap-2 xl:h-16 xl:gap-3"><Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-sm text-lg font-bold"><img src="/logo.svg" alt="JM" width="44" height="44" className="h-11 w-11 shrink-0 rounded-md" /><span className="sr-only 2xl:not-sr-only 2xl:inline">JM Control Panel</span></Link><DesktopNavigation /><div className="ml-auto flex items-center gap-1"><button onClick={toggleTheme} className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`} aria-label="Cambiar tema">{dark ? <Sun size={17} /> : <Moon size={17} />}</button><button className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`} aria-label="Notificaciones"><Bell size={17} /></button><span className={`ml-2 grid h-7 w-7 place-items-center rounded-full text-[10px] font-semibold ${dark ? "bg-white text-black" : "bg-black text-white"}`}>ML</span></div></div></div></nav><main className="app-page-scroll min-h-screen overflow-x-hidden pb-[var(--app-tab-height)] pt-[var(--app-nav-height)]">{children}</main><BottomNav dark={dark} /></div>;
}
