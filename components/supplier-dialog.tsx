'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import axios from 'axios';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useUiStore } from '@/lib/ui-store';
import { validateSupplierFields } from '@/lib/helpers';
import {
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
} from '@/features/suppliers/hooks/use-supplier-queries';
import type { Supplier, SupplierForm } from '@/features/suppliers/types';

const initialValues: SupplierForm = {
  name: '',
  contact: '',
  phone: '',
  orderDay: '',
  deliveryDay: '',
};

export function SupplierDialog({
  open,
  onOpenChange,
  editingSupplier,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSupplier?: Supplier | null;
}) {
  const dark = useUiStore((state) => state.theme === 'dark');
  const surface = dark
    ? 'border-[#442124] bg-[#0b0b0b] text-[#f4f4f4]'
    : 'border-[#e5e5e5] bg-white text-[#111]';
  const field = dark ? 'border-[#262626] bg-[#111]' : 'border-[#d8d8d8] bg-white';
  const muted = dark ? 'text-[#929292]' : 'text-[#666]';
  const createSupplier = useCreateSupplierMutation();
  const updateSupplier = useUpdateSupplierMutation();
  const editing = Boolean(editingSupplier);
  const values = editingSupplier
    ? {
        name: editingSupplier.name,
        contact: editingSupplier.contact || '',
        phone: editingSupplier.phone || '',
        orderDay: editingSupplier.orderDay || '',
        deliveryDay: editingSupplier.deliveryDay || '',
      }
    : initialValues;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border p-6 shadow-[0_9px_22px_rgba(85,20,24,.3)] max-sm:top-2 max-sm:translate-y-0 max-sm:p-4 ${surface}`}
        >
          <div className="flex items-start justify-between gap-4">
          <Dialog.Title className="text-lg font-semibold">
            {editing ? 'Editar proveedor' : 'Crear proveedor'}
          </Dialog.Title>
            <Dialog.Close
              aria-label="Cerrar"
              className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`}
            >
              <X size={17} />
            </Dialog.Close>
          </div>

          <Formik
            enableReinitialize
            initialValues={values}
            validate={validateSupplierFields}
            onSubmit={async (values, { resetForm }) => {
              try {
                if (editing && editingSupplier) {
                  await updateSupplier.mutateAsync({ id: editingSupplier.id, values });
                } else {
                  await createSupplier.mutateAsync(values);
                }
                resetForm();
                onOpenChange(false);
                toast.success(editing ? 'Proveedor actualizado correctamente' : 'Proveedor creado correctamente');
              } catch (error: unknown) {
                toast.error(
                  axios.isAxiosError(error)
                    ? error.response?.data?.error || 'No se pudo guardar el proveedor'
                    : 'No se pudo guardar el proveedor',
                );
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="mt-6 grid gap-4">
                <label className="text-sm font-medium">
                  Nombre
                  <Field
                    name="name"
                    placeholder="Nombre del proveedor"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                  <ErrorMessage name="name" component="p" className="mt-1 text-xs text-[#f87171]" />
                </label>
                <label className="text-sm font-medium">
                  Contacto
                  <Field
                    name="contact"
                    placeholder="Persona de contacto"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  Teléfono
                  <Field
                    name="phone"
                    type="tel"
                    placeholder="Teléfono"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  Días de levantar pedido
                  <Field
                    name="orderDay"
                    placeholder="Ej. Lunes, Miércoles y Viernes"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  Días de entrega
                  <Field
                    name="deliveryDay"
                    placeholder="Ej. Martes y Jueves"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                </label>
                <div className="mt-2 flex justify-end gap-2 max-sm:flex-col-reverse">
                  <Dialog.Close
                    type="button"
                    className={`rounded-md px-3 py-2 text-sm ${muted} hover:text-[#d71920]`}
                  >
                    Cancelar
                  </Dialog.Close>
                  <button
                    type="submit"
                    disabled={isSubmitting || createSupplier.isPending || updateSupplier.isPending}
                    className="rounded-md bg-[#d71920] px-4 py-2 text-sm font-medium text-white disabled:cursor-wait disabled:opacity-60"
                  >
                    {isSubmitting || createSupplier.isPending || updateSupplier.isPending
                      ? 'Guardando…'
                      : editing
                        ? 'Guardar cambios'
                        : 'Crear proveedor'}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
