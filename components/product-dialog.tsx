'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Field, Form, Formik } from 'formik';
import axios from 'axios';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useUiStore } from '@/lib/ui-store';
import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from '@/features/products/hooks/use-product-queries';
import { useSupplierOptionsQuery } from '@/features/suppliers/hooks/use-supplier-queries';
import { useCategoryOptionsQuery } from '@/features/catalogs/hooks/use-catalog-queries';
import type { Product, ProductForm } from '@/features/products/types';

const empty: ProductForm = {
  sku: '',
  name: '',
  stock: 0,
  minStock: 0,
  purchasePriceCents: 0,
  priceCents: 0,
  supplierId: null,
  categoryId: null,
};

export function ProductDialog({
  open,
  onOpenChange,
  editingProduct,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct?: Product | null;
}) {
  const dark = useUiStore((state) => state.theme === 'dark');
  const create = useCreateProductMutation();
  const update = useUpdateProductMutation();
  const { data: supplierOptions } = useSupplierOptionsQuery();
  const { data: categoryOptions } = useCategoryOptionsQuery();
  const editing = Boolean(editingProduct);
  const values = editingProduct
    ? {
        sku: editingProduct.sku,
        name: editingProduct.name,
        stock: editingProduct.stock,
        minStock: editingProduct.minStock,
        purchasePriceCents: editingProduct.purchasePriceCents / 100,
        priceCents: editingProduct.priceCents / 100,
        supplierId: editingProduct.supplierId,
        categoryId: editingProduct.categoryId,
      }
    : empty;
  const field = dark ? 'border-[#262626] bg-[#111]' : 'border-[#d8d8d8] bg-white';
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border p-6 ${dark ? 'border-[#442124] bg-[#0b0b0b] text-white' : 'border-[#e5e5e5] bg-white text-[#111]'}`}
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold">
              {editing ? 'Editar producto' : 'Crear producto'}
            </Dialog.Title>
            <Dialog.Close aria-label="Cerrar">
              <X size={17} />
            </Dialog.Close>
          </div>
          <Formik
            initialValues={values}
            enableReinitialize
            onSubmit={async (formValues, { resetForm }) => {
              const payload = {
                ...formValues,
                purchasePriceCents: Math.round(formValues.purchasePriceCents * 100),
                priceCents: Math.round(formValues.priceCents * 100),
              };
              try {
                if (editing && editingProduct)
                  await update.mutateAsync({ id: editingProduct.id, values: payload });
                else await create.mutateAsync(payload);
                resetForm();
                onOpenChange(false);
                toast.success(editing ? 'Producto actualizado' : 'Producto creado');
              } catch (error: unknown) {
                toast.error(
                  axios.isAxiosError(error)
                    ? error.response?.data?.error || 'No se pudo guardar el producto'
                    : 'No se pudo guardar el producto',
                );
              }
            }}
          >
            <Form className="mt-6 grid gap-4">
              <label className="text-sm font-medium">
                SKU
                <Field
                  name="sku"
                  className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                />
              </label>
              <label className="text-sm font-medium">
                Nombre
                <Field
                  name="name"
                  className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Precio de compra
                  <Field
                    name="purchasePriceCents"
                    type="number"
                    step="0.01"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  Precio de venta
                  <Field
                    name="priceCents"
                    type="number"
                    step="0.01"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  Existencias
                  <Field
                    name="stock"
                    type="number"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  Mínimo
                  <Field
                    name="minStock"
                    type="number"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                  />
                </label>
              </div>
              <label className="text-sm font-medium">
                Proveedor
                <Field
                  as="select"
                  name="supplierId"
                  className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                >
                  <option value="">Sin proveedor</option>
                  {supplierOptions?.suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </Field>
              </label>
              <label className="text-sm font-medium">
                Categoría
                <Field
                  as="select"
                  name="categoryId"
                  className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                >
                  <option value="">Sin categoría</option>
                  {categoryOptions?.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Field>
              </label>
              <div className="flex justify-end gap-2">
                <Dialog.Close type="button" className="rounded-md px-3 py-2 text-sm">
                  Cancelar
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={create.isPending || update.isPending}
                  className="rounded-md bg-[#d71920] px-4 py-2 text-sm font-medium text-white"
                >
                  {editing ? 'Guardar cambios' : 'Crear producto'}
                </button>
              </div>
            </Form>
          </Formik>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
