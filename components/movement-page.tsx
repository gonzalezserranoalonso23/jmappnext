'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { NavigationFrame } from '@/components/navigation-frame';
import { InventoryMovementDialog } from '@/components/inventory-movement-dialog';
import { SaleDialog } from '@/components/sale-dialog';

export function MovementPage({ type }: { type: 'ENTRY' | 'ISSUE' }) {
  const [open, setOpen] = useState(false);
  const isEntry = type === 'ENTRY';
  return (
    <NavigationFrame>
      <div className="page-content-shell mx-auto max-w-5xl px-3 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <h1 className="mt-3 text-3xl font-semibold">{isEntry ? 'Entradas' : 'Salidas'}</h1>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-10 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#d71920] px-4 text-sm font-medium text-white sm:w-auto"
          >
            <Plus size={16} /> Nueva {isEntry ? 'entrada' : 'salida'}
          </button>
        </div>
        <section className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
          <h2 className="font-semibold">Movimiento de inventario</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Usa el botón superior para probar la actualización de stock con datos mock.
          </p>
        </section>
        {isEntry ? (
          <InventoryMovementDialog
            type={type}
            open={open}
            onOpenChange={setOpen}
            onCreated={() => undefined}
          />
        ) : (
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <SaleDialog onSuccess={() => setOpen(false)} />
          </Dialog.Root>
        )}
      </div>
    </NavigationFrame>
  );
}
