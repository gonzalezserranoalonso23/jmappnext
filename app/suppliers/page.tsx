'use client';

import axios from 'axios';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavigationFrame } from '@/components/navigation-frame';
import { SupplierDialog } from '@/components/supplier-dialog';
import { FormFilter } from '@/components/form-filter';
import { useIntersectionObserver } from '@/lib/use-intersection-observer';
import {
  useDeleteSupplierMutation,
  useSuppliersQuery,
} from '@/features/suppliers/hooks/use-supplier-queries';
import type { Supplier } from '@/features/suppliers/types';

export default function SuppliersPage() {
  const [open, setOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [query, setQuery] = useState('');
  const {
    data: supplierPages,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSuppliersQuery(query);
  const suppliers = supplierPages?.pages.flatMap((page) => page.suppliers) || [];
  const deleteSupplier = useDeleteSupplierMutation();
  const { elementRef: loadMoreRef, isIntersecting } = useIntersectionObserver<HTMLDivElement>({
    rootMargin: '160px',
  });
  useEffect(() => {
    if (isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isIntersecting]);

  const removeSupplier = async (supplier: Supplier) => {
    if (!window.confirm(`¿Eliminar a ${supplier.name}?`)) return;
    try {
      await deleteSupplier.mutateAsync(supplier.id);
      toast.success('Proveedor eliminado');
    } catch (error: unknown) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.error || 'No se pudo eliminar el proveedor'
          : 'No se pudo eliminar el proveedor',
      );
    }
  };

  return (
    <NavigationFrame adminOnly>
      <div className="page-content-shell mx-auto max-w-5xl px-3 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
          <h1 className="text-3xl font-semibold">Proveedores</h1>
          <button
            type="button"
            onClick={() => {
              setEditingSupplier(null);
              setOpen(true);
            }}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#d71920] px-4 text-sm font-medium text-white sm:w-auto"
          >
            <Plus size={16} />
            Nuevo proveedor
          </button>
        </div>

        <section className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-semibold">Proveedores registrados</h2>
            <FormFilter query={query} onQueryChange={setQuery} placeholder="Buscar proveedores" />
          </div>
          {isLoading ? (
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">Cargando…</p>
          ) : isError ? (
            <p className="mt-4 text-sm text-[#d71920]">No se pudieron cargar los proveedores.</p>
          ) : suppliers.length ? (
            <>
              <div className="mt-6 grid gap-3 md:hidden">
                {suppliers.map((supplier) => (
                  <article
                    key={supplier.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold">{supplier.name}</h3>
                        <p className="mt-1 truncate text-sm text-[var(--muted-foreground)]">
                          {supplier.contact || 'Sin contacto'}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          aria-label={`Editar a ${supplier.name}`}
                          title="Editar proveedor"
                          onClick={() => {
                            setEditingSupplier(supplier);
                            setOpen(true);
                          }}
                          className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920]"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Borrar a ${supplier.name}`}
                          title="Borrar proveedor"
                          disabled={deleteSupplier.isPending}
                          onClick={() => removeSupplier(supplier)}
                          className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920] disabled:cursor-wait disabled:opacity-40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <dl className="mt-4 grid gap-3 border-t border-[var(--border)] pt-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-[var(--muted-foreground)]">Teléfono</dt>
                        <dd className="mt-1">{supplier.phone || '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--muted-foreground)]">
                          Días para levantar pedido
                        </dt>
                        <dd className="mt-1">{supplier.orderDay || '—'}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-[var(--muted-foreground)]">Días de entrega</dt>
                        <dd className="mt-1">{supplier.deliveryDay || '—'}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
              <div className="mt-6 hidden overflow-x-auto md:block">
                <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-3 py-3 font-medium">Proveedor</th>
                    <th className="px-3 py-3 font-medium">Contacto</th>
                    <th className="px-3 py-3 font-medium">Teléfono</th>
                    <th className="px-3 py-3 font-medium">Días para levantar pedido</th>
                    <th className="px-3 py-3 font-medium">Días de entrega</th>
                    <th className="px-3 py-3 text-right font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-3 py-3 font-medium">{supplier.name}</td>
                      <td className="px-3 py-3">{supplier.contact || '—'}</td>
                      <td className="px-3 py-3">{supplier.phone || '—'}</td>
                      <td className="px-3 py-3">{supplier.orderDay || '—'}</td>
                      <td className="px-3 py-3">{supplier.deliveryDay || '—'}</td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            aria-label={`Editar a ${supplier.name}`}
                            title="Editar proveedor"
                            onClick={() => {
                              setEditingSupplier(supplier);
                              setOpen(true);
                            }}
                            className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920]"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Borrar a ${supplier.name}`}
                            title="Borrar proveedor"
                            disabled={deleteSupplier.isPending}
                            onClick={() => removeSupplier(supplier)}
                            className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920] disabled:cursor-wait disabled:opacity-40"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </div>
              {hasNextPage && (
                <div ref={loadMoreRef} className="h-8" aria-hidden="true" />
              )}
            </>
          ) : (
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">
              {query ? 'No se encontraron proveedores.' : 'No hay proveedores registrados.'}
            </p>
          )}
        </section>
        <SupplierDialog
          open={open}
          editingSupplier={editingSupplier}
          onOpenChange={setOpen}
        />
      </div>
    </NavigationFrame>
  );
}
