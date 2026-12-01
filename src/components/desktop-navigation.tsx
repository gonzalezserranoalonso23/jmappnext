"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navigation, navigationGroups, type NavigationGroup } from "@/components/app-navigation";

function NavigationDropdown({ group }: { group: NavigationGroup }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const Icon = group.icon;
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  return <div ref={ref} className="relative"><button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className={`relative inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2 text-sm font-medium text-[#666] transition-colors hover:bg-[#281416] hover:text-white 2xl:px-2.5 ${open ? "bg-[#281416] text-white" : ""}`}><Icon className="h-4 w-4 shrink-0" /><span>{group.label}</span><ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} /></button>{open && <div className="absolute left-0 top-full z-[60] mt-1 min-w-44 rounded-md border border-[#e5e5e5] bg-white p-1 text-[#111] shadow-lg dark:border-[#442124] dark:bg-[#111] dark:text-[#f4f4f4]">{group.items.map(({ label, href, icon: ItemIcon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-medium text-[#666] transition-colors hover:bg-[#fff0f1] hover:text-[#b8202a] dark:text-[#929292] dark:hover:bg-[#281416] dark:hover:text-[#ff5b64]"><ItemIcon className="h-4 w-4 shrink-0" /><span>{label}</span></Link>)}</div>}</div>;
}

export function DesktopNavigation() {
  return <div className="hidden min-w-0 flex-1 items-center justify-evenly gap-1 overflow-visible xl:flex">{navigation.map(({ label, href, icon: Icon }, index) => <Link key={href} href={href} className={`relative inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-2 text-sm transition-colors hover:bg-[#281416] hover:text-white 2xl:px-2.5 ${index === 0 ? "font-semibold text-[#d71920] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#d71920] after:content-['']" : "text-[#666]"}`}><Icon className="h-4 w-4 shrink-0" /><span>{label}</span></Link>)}{navigationGroups.map((group) => <NavigationDropdown key={group.label} group={group} />)}</div>;
}
