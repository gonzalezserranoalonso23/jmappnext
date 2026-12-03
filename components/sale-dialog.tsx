'use client';

import * as Dialog from '@radix-ui/react-dialog';
import axios from 'axios';
import { Form, Formik } from 'formik';
import { Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useProductsQuery } from '@/features/products/hooks/use-product-queries';
import type { Product } from '@/features/products/types';
import { api } from '@/lib/axios';
import { useSaleCartStore } from '@/lib/sale-cart-store';
import { useUiStore } from '@/lib/ui-store';

type SaleForm = { paymentMethod: 'CARD' | 'CASH' };
const initialValues: SaleForm = { paymentMethod: 'CASH' };
const formatCurrency = (cents: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);

/** Renders the persisted cart used to register a bulk sale. */
export function SaleDialog({ onSuccess }: { onSuccess: () => void }) {
  const dark = useUiStore((state) => state.theme === 'dark');
  const { data, isLoading } = useProductsQuery();
  const products = useMemo(() => data?.pages.flatMap((page) => page.products) || [], [data?.pages]);
  const { items, addItem, increaseItem, decreaseItem, removeItem, clearCart } = useSaleCartStore();
  const [search, setSearch] = useState('');
  const surface = dark ? 'bg-[#080808] text-[#f4f4f4]' : 'bg-white text-[#111]';
  const muted = dark ? 'text-[#929292]' : 'text-[#666]';
  const field = dark
    ? 'border-[#262626] bg-[#111] text-white'
    : 'border-[#d7d7d7] bg-white text-[#111]';
  const matches = useMemo(
    () =>
      products.filter((product) =>
        `${product.name} ${product.sku}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, search],
  );
  const cart = items.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId),
  }));
  const total = cart.reduce(
    (sum, item) => sum + (item.product?.priceCents || 0) * item.quantity,
    0,
  );

  const addProduct = (product: Product) => {
    addItem(product.id);
    setSearch('');
  };

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
      <Dialog.Content
        className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg border border-[#442124] p-6 shadow-[0_9px_22px_rgba(85,20,24,.16)] max-sm:top-2 max-sm:translate-y-0 max-sm:p-4 ${surface}`}
      >
        <div className="flex items-start justify-between">
          <Dialog.Title className="text-lg font-semibold">Nueva salida</Dialog.Title>
          <Dialog.Close aria-label="Cerrar" className={`rounded-md p-2 ${muted}`}>
            <X size={17} />
          </Dialog.Close>
        </div>
        <Formik
          initialValues={initialValues}
          onSubmit={async (values, { resetForm, setSubmitting }) => {
            if (!items.length) {
              toast.error('Agrega al menos un producto');
              setSubmitting(false);
              return;
            }
            try {
              await api.post('/api/sales', { items, paymentMethod: values.paymentMethod });
              clearCart();
              resetForm();
              toast.success('Salida registrada correctamente');
              onSuccess();
            } catch (error: unknown) {
              toast.error(
                axios.isAxiosError(error)
                  ? error.response?.data?.error || 'No se pudo registrar la salida'
                  : 'No se pudo registrar la salida',
              );
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="mt-6 grid gap-5">
              <div className="relative">
                <label htmlFor="product-search" className="text-sm font-medium">
                  Buscar producto
                </label>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-2.5" size={16} />
                  <input
                    id="product-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={isLoading ? 'Cargando productos…' : 'Nombre o SKU'}
                    className={`h-10 w-full rounded-md border pl-9 pr-3 text-sm ${field}`}
                  />
                </div>
                {search && matches.length ? (
                  <div
                    className={`absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-md border p-1 shadow-lg ${surface}`}
                  >
                    {matches.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => addProduct(product)}
                        className="flex w-full justify-between rounded px-3 py-2 text-left text-sm hover:bg-[#fff0f1] hover:text-[#d71920]"
                      >
                        <span>{product.name}</span>
                        <span className={muted}>{product.sku}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="divide-y rounded-md border border-[var(--border)]">
                {cart.length ? (
                  cart.map(
                    ({ productId, quantity, product }) =>
                      product && (
                        <div
                          key={productId}
                          className="flex items-center justify-between gap-3 p-3 text-sm"
                        >
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className={muted}>{formatCurrency(product.priceCents)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => decreaseItem(productId)}>
                              <Minus size={15} />
                            </button>
                            <span>{quantity}</span>
                            <button type="button" onClick={() => increaseItem(productId)}>
                              <Plus size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(productId)}
                              className="text-[#d71920]"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ),
                  )
                ) : (
                  <p className={`p-4 text-sm ${muted}`}>No hay productos en el carrito.</p>
                )}
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Pago
                  <select
                    value={values.paymentMethod}
                    onChange={(event) => setFieldValue('paymentMethod', event.target.value)}
                    className={`ml-2 h-9 rounded-md border px-2 ${field}`}
                  >
                    <option value="CASH">Efectivo</option>
                    <option value="CARD">Tarjeta</option>
                  </select>
                </label>
                <p className="font-semibold">Total: {formatCurrency(total)}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Dialog.Close type="button" className={`rounded-md px-3 py-2 text-sm ${muted}`}>
                  Cancelar
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-md bg-[#d71920] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                >
                  {isSubmitting ? 'Guardando…' : 'Registrar salida'}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
