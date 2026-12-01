"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus } from "lucide-react";
import { useState } from "react";
import { NavigationFrame } from "@/components/navigation-frame";
import { SaleDialog } from "@/components/sale-dialog";
export default function VentasPage() { const [open, setOpen] = useState(false); return <NavigationFrame><div className="page-content-shell mx-auto max-w-5xl px-3 py-8 sm:px-6"><div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-semibold">Ventas</h1><p className="mt-2 text-sm text-[var(--muted-foreground)]">Consulta y registra las ventas de la tienda.</p></div><Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Trigger asChild><button type="button" className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#d71920] px-4 text-sm font-medium text-white"><Plus size={16} /> Nueva venta</button></Dialog.Trigger><SaleDialog onSuccess={() => setOpen(false)} /></Dialog.Root></div><section className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6"><h2 className="font-semibold">Ventas recientes</h2><p className="mt-2 text-sm text-[var(--muted-foreground)]">Las ventas registradas aparecerán aquí.</p></section></div></NavigationFrame>; }
