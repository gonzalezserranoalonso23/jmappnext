'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Formik, Form, Field } from 'formik';
import { X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { api } from '@/lib/axios';
import { useUiStore } from '@/lib/ui-store';
import { useProductsQuery } from '@/features/products/hooks/use-product-queries';

export function InventoryMovementDialog({
  type,
  open,
  onOpenChange,
  onCreated,
}: {
  type: 'ENTRY' | 'ISSUE';
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const dark = useUiStore((state) => state.theme === 'dark');
  const field = dark ? 'border-[#262626] bg-[#111] text-white' : 'border-[#d8d8d8] bg-white';
  const muted = dark ? 'text-[#929292]' : 'text-[#666]';
  const isEntry = type === 'ENTRY';
  const { data, isLoading } = useProductsQuery();
  const products = data?.pages.flatMap((page) => page.products) || [];
  const firstProduct = products[0];
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border p-6 shadow-[0_9px_22px_rgba(85,20,24,.3)] ${dark ? 'border-[#442124] bg-[#0b0b0b] text-[#f4f4f4]' : 'border-[#e5e5e5] bg-white text-[#111]'}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold">
                {isEntry ? 'Registrar entrada' : 'Registrar salida'}
              </Dialog.Title>
              <Dialog.Description className={`mt-2 text-sm ${muted}`}>
                Actualiza el inventario con un movimiento de prueba.
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Cerrar" className={`rounded-md p-2 ${muted}`}>
              <X size={17} />
            </Dialog.Close>
          </div>
          <Formik
            initialValues={{
              productId: firstProduct?.id || '',
              quantity: 1,
              unitCostCents: firstProduct?.priceCents || 0,
              paymentMethod: 'CASH' as 'CARD' | 'CASH',
            }}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              try {
                if (isEntry) await api.post('/api/purchases', values);
                else await api.post('/api/sales', { ...values, unitCostCents: undefined });
                toast.success(`${isEntry ? 'Entrada' : 'Salida'} registrada`);
                resetForm();
                onCreated();
                onOpenChange(false);
              } catch (error: unknown) {
                toast.error(
                  axios.isAxiosError(error)
                    ? error.response?.data?.error || 'No se pudo registrar el movimiento'
                    : 'No se pudo registrar el movimiento',
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <Form className="mt-6 grid gap-4">
              <label className="text-sm font-medium">
                Producto
                <Field
                  as="select"
                  name="productId"
                  disabled={isLoading}
                  className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </Field>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Cantidad
                  <Field
                    name="quantity"
                    type="number"
                    min="1"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  {isEntry ? 'Costo unitario (centavos)' : 'Método de pago'}
                  {isEntry ? (
                    <Field
                      name="unitCostCents"
                      type="number"
                      min="0"
                      className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                    />
                  ) : (
                    <Field
                      as="select"
                      name="paymentMethod"
                      className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                    >
                      <option value="CASH">Efectivo</option>
                      <option value="CARD">Tarjeta</option>
                    </Field>
                  )}
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <Dialog.Close type="button" className={`rounded-md px-3 py-2 text-sm ${muted}`}>
                  Cancelar
                </Dialog.Close>
                <button
                  type="submit"
                  className="rounded-md bg-[#d71920] px-4 py-2 text-sm font-medium text-white"
                >
                  Guardar
                </button>
              </div>
            </Form>
          </Formik>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
