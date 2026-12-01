"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { navigation } from "@/components/app-navigation";
import { MoreDialog } from "@/components/more-dialog";

export function BottomNav({ dark }: { dark: boolean }) {
  const muted = dark ? "text-[#929292]" : "text-[#666]";
  return <nav aria-label="Navegación inferior" className={`app-tab-bar fixed inset-x-0 bottom-0 z-50 border-t px-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur-md xl:hidden ${dark ? "border-[#262626] bg-[#080808]/95" : "border-[#e5e5e5] bg-white/95"}`}><div className="mx-auto grid h-[3.25rem] w-full grid-cols-5 px-1 sm:max-w-2xl sm:px-2">{navigation.slice(0, 4).map(({ label, href, icon: Icon }, index) => <Link key={label} href={href} className={`relative flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-md px-1 py-1.5 text-xs ${index === 0 ? "bg-[#fff2f3] font-semibold text-[#d71920] dark:bg-transparent" : `font-medium ${muted}`}`}><span className={`relative flex h-6 w-6 items-center justify-center rounded-lg ${index === 0 ? "bg-[#ffe2e4] text-[#d71920] ring-1 ring-inset ring-[#d71920]/30 dark:bg-[#281416] dark:ring-0" : ""}`}><Icon className="h-5 w-5" /></span><span className="w-full truncate text-center">{label}</span></Link>)}<Dialog.Root><Dialog.Trigger asChild><button className={`relative flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-md px-1 py-1.5 text-xs font-medium ${muted}`}><span className="relative flex h-6 w-6 items-center justify-center rounded-lg"><MoreHorizontal className="h-5 w-5" /></span><span className="w-full truncate text-center">Más</span></button></Dialog.Trigger><MoreDialog /></Dialog.Root></div></nav>;
}
