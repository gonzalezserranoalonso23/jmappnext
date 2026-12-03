'use client';

import axios from 'axios';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FormFilter } from '@/components/form-filter';
import { NavigationFrame } from '@/components/navigation-frame';
import { ProductDialog } from '@/components/product-dialog';
import { useIntersectionObserver } from '@/lib/use-intersection-observer';
import {
  useDeleteProductMutation,
  useProductsQuery,
} from '@/features/products/hooks/use-product-queries';
import type { Product } from '@/features/products/types';

const formatCurrency = (cents: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);

export default function ProductsPage() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useProductsQuery(query);
  const products = data?.pages.flatMap((page) => page.products) || [];
  const remove = useDeleteProductMutation();
  const { elementRef, isIntersecting } = useIntersectionObserver<HTMLDivElement>({
    rootMargin: '160px',
  });
  useEffect(() => {
    if (isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isIntersecting]);
  const removeProduct = async (product: Product) => {
    if (!window.confirm(`¿Eliminar ${product.name}?`)) return;
    try {
      await remove.mutateAsync(product.id);
      toast.success('Producto eliminado');
    } catch (error: unknown) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.error || 'No se pudo eliminar el producto'
          : 'No se pudo eliminar el producto',
      );
    }
  };
  const actions = (product: Product) => (
    <div className="flex shrink-0 gap-1">
      <button
        type="button"
        aria-label={`Editar ${product.name}`}
        onClick={() => {
          setEditing(product);
          setOpen(true);
        }}
        className="rounded-md p-2 text-[var(--muted-foreground)] hover:text-[#d71920]"
      >
        <Pencil size={16} />
      </button>
      <button
        type="button"
        aria-label={`Borrar ${product.name}`}
        onClick={() => removeProduct(product)}
        className="rounded-md p-2 text-[var(--muted-foreground)] hover:text-[#d71920]"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
  return (
    <NavigationFrame adminOnly>
      <div className="page-content-shell mx-auto max-w-5xl px-3 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
          <h1 className="text-3xl font-semibold">Productos</h1>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
            className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#d71920] px-4 text-sm font-medium text-white"
          >
            <Plus size={16} />
            Nuevo producto
          </button>
        </div>
        <section className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-semibold">Productos registrados</h2>
            <FormFilter query={query} onQueryChange={setQuery} placeholder="Buscar productos" />
          </div>
          {isLoading ? (
            <p className="mt-4 text-sm">Cargando…</p>
          ) : isError ? (
            <p className="mt-4 text-sm text-[#d71920]">No se pudieron cargar los productos.</p>
          ) : products.length ? (
            <>
              <div className="mt-5 grid gap-3 md:hidden">
                {products.map((product) => (
                  <article
                    key={product.id}
                    className="rounded-lg border border-[var(--border)] p-4"
                  >
                    <div className="flex justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="text-sm text-[var(--muted-foreground)]">SKU: {product.sku}</p>
                      </div>
                      {actions(product)}
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <dt className="text-xs text-[var(--muted-foreground)]">Precio de compra</dt>
                        <dd>{formatCurrency(product.purchasePriceCents)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--muted-foreground)]">Precio de venta</dt>
                        <dd>{formatCurrency(product.priceCents)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--muted-foreground)]">Stock</dt>
                        <dd>{product.stock}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
              <div className="mt-5 hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                    <tr>
                      <th className="px-3 py-3">Producto</th>
                      <th className="px-3 py-3">SKU</th>
                      <th className="px-3 py-3">Precio de compra</th>
                      <th className="px-3 py-3">Precio de venta</th>
                      <th className="px-3 py-3">Stock</th>
                      <th className="px-3 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className="border-b border-[var(--border)]">
                        <td className="px-3 py-3 font-medium">{product.name}</td>
                        <td className="px-3 py-3">{product.sku}</td>
                        <td className="px-3 py-3">{formatCurrency(product.purchasePriceCents)}</td>
                        <td className="px-3 py-3">{formatCurrency(product.priceCents)}</td>
                        <td className="px-3 py-3">{product.stock}</td>
                        <td className="px-3 py-3">{actions(product)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {hasNextPage && <div ref={elementRef} className="h-8" />}
            </>
          ) : (
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">
              {query ? 'No se encontraron productos.' : 'No hay productos registrados.'}
            </p>
          )}
        </section>
        <ProductDialog open={open} editingProduct={editing} onOpenChange={setOpen} />
      </div>
    </NavigationFrame>
  );
}
