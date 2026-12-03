'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Formik, Form, Field } from 'formik';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/lib/axios';
import { useUiStore } from '@/lib/ui-store';

export function AttendanceDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const dark = useUiStore((state) => state.theme === 'dark');
  const field = dark ? 'border-[#262626] bg-[#111] text-white' : 'border-[#d8d8d8] bg-white';
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border p-6 ${dark ? 'border-[#442124] bg-[#0b0b0b] text-[#f4f4f4]' : 'border-[#e5e5e5] bg-white text-[#111]'}`}
        >
          <div className="flex justify-between">
            <div>
              <Dialog.Title className="text-lg font-semibold">Registrar asistencia</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-[var(--muted-foreground)]">
                Guarda entrada y salida en horario de Ciudad de México.
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Cerrar" className="p-2 text-[var(--muted-foreground)]">
              <X size={17} />
            </Dialog.Close>
          </div>
          <Formik
            initialValues={{
              attendanceDate: '2026-12-01',
              checkIn: '08:00',
              checkOut: '17:00',
              status: 'PRESENT',
            }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await api.post('/api/attendance', values);
                toast.success('Asistencia registrada');
                onCreated();
                onOpenChange(false);
              } catch {
                toast.error('No se pudo registrar la asistencia');
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <Form className="mt-6 grid gap-4">
              <label className="text-sm font-medium">
                Fecha
                <Field
                  name="attendanceDate"
                  type="date"
                  className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Entrada
                  <Field
                    name="checkIn"
                    type="time"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                  />
                </label>
                <label className="text-sm font-medium">
                  Salida
                  <Field
                    name="checkOut"
                    type="time"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm ${field}`}
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <Dialog.Close
                  type="button"
                  className="rounded-md px-3 py-2 text-sm text-[var(--muted-foreground)]"
                >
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
