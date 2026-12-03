'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useUiStore } from '@/lib/ui-store';
import { validateUserFields } from '@/lib/helpers';
import { useCreateUserMutation, useUpdateUserMutation } from '@/features/users/hooks/use-user-queries';
import type { SerializedUser, UserForm } from '@/features/users/types';

const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const emptySchedules = () =>
  daysOfWeek.map(() => ({ enabled: false, entryTime: '08:00', exitTime: '17:00' }));
const initialValues: UserForm = {
  fullName: '',
  username: '',
  password: '',
  isAdmin: false,
  isScheduled: false,
  schedules: emptySchedules(),
};

export function UserDialog({
  open,
  onOpenChange,
  editingUser,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingUser?: SerializedUser | null;
}) {
  const createUser = useCreateUserMutation();
  const updateUser = useUpdateUserMutation();
  const dark = useUiStore((state) => state.theme === 'dark');
  const surface = dark
    ? 'border-[#442124] bg-[#0b0b0b] text-[#f4f4f4]'
    : 'border-[#e5e5e5] bg-white text-[#111]';
  const field = dark ? 'border-[#262626] bg-[#111]' : 'border-[#d8d8d8] bg-white';
  const muted = dark ? 'text-[#929292]' : 'text-[#666]';
  const editing = Boolean(editingUser);
  const values = editingUser
    ? {
        ...initialValues,
        fullName: editingUser.fullName,
        username: editingUser.username,
        isAdmin: editingUser.isAdmin,
        isScheduled: Boolean(editingUser.isScheduled),
      }
    : initialValues;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-lg border p-6 shadow-[0_9px_22px_rgba(85,20,24,.3)] max-sm:top-2 max-sm:translate-y-0 max-sm:p-4 ${surface}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold">
                {editing ? 'Editar usuario' : 'Crear usuario'}
              </Dialog.Title>
            </div>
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
            validate={(formValues) => validateUserFields(formValues, !editing)}
            onSubmit={async (formValues, { resetForm, setSubmitting }) => {
              try {
                if (editing && editingUser) {
                  await updateUser.mutateAsync({ id: editingUser.id, values: formValues });
                } else {
                  await createUser.mutateAsync(formValues);
                }
                resetForm();
                onOpenChange(false);
                toast.success(
                  editing ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente',
                );
              } catch (error: unknown) {
                toast.error(
                  axios.isAxiosError(error)
                    ? error.response?.data?.error || 'No se pudo guardar el usuario'
                    : 'No se pudo guardar el usuario',
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="mt-6 grid gap-4">
                <label className="text-sm font-medium">
                  Nombre completo
                  <Field
                    name="fullName"
                    placeholder="Nombre completo"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                  <ErrorMessage
                    name="fullName"
                    component="p"
                    className="mt-1 text-xs text-[#f87171]"
                  />
                </label>
                <label className="text-sm font-medium">
                  Usuario
                  <Field
                    name="username"
                    placeholder="usuario"
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                  <ErrorMessage
                    name="username"
                    component="p"
                    className="mt-1 text-xs text-[#f87171]"
                  />
                </label>
                <label className="text-sm font-medium">
                  Contraseña
                  <Field
                    name="password"
                    type="password"
                    placeholder={editing ? 'Dejar vacío para conservarla' : 'Mínimo 8 caracteres'}
                    className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}
                  />
                  <ErrorMessage
                    name="password"
                    component="p"
                    className="mt-1 text-xs text-[#f87171]"
                  />
                </label>
                <label className={`flex items-center gap-2 text-sm ${muted}`}>
                  <Field name="isAdmin" type="checkbox" /> Administrador
                </label>
                <label className={`flex items-center gap-2 text-sm ${muted}`}>
                  <Field name="isScheduled" type="checkbox" /> Tiene horario programado
                </label>
                <div className="rounded-md border border-[var(--border)] p-3">
                  <p className={`mb-3 text-sm font-medium ${muted}`}>Horario semanal</p>
                  <div className="grid gap-2">
                    {daysOfWeek.map((day, index) => (
                      <div
                        key={day}
                        className="grid min-w-0 grid-cols-2 items-center gap-2 text-sm"
                      >
                        <label className={`col-span-2 flex min-w-0 items-center gap-2 ${muted}`}>
                          <Field name={`schedules[${index}].enabled`} type="checkbox" />{' '}
                          <span className="truncate">{day}</span>
                        </label>
                        <Field
                          name={`schedules[${index}].entryTime`}
                          type="time"
                          className={`h-9 min-w-0 w-full rounded-md border px-2 text-sm ${field}`}
                        />
                        <Field
                          name={`schedules[${index}].exitTime`}
                          type="time"
                          className={`h-9 min-w-0 w-full rounded-md border px-2 text-sm ${field}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-2 flex justify-end gap-2 max-sm:flex-col-reverse">
                  <Dialog.Close
                    type="button"
                    className={`shrink-0 rounded-md px-3 py-2 text-sm ${muted} hover:text-[#d71920]`}
                  >
                    Cancelar
                  </Dialog.Close>
                  <button
                    type="submit"
                    disabled={isSubmitting || createUser.isPending || updateUser.isPending}
                    className="shrink-0 rounded-md bg-[#d71920] px-4 py-2 text-sm font-medium text-white hover:bg-[#a9141a] disabled:cursor-wait disabled:opacity-60"
                  >
                    {isSubmitting || createUser.isPending || updateUser.isPending
                      ? 'Guardando…'
                      : editing
                        ? 'Guardar cambios'
                        : 'Crear usuario'}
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
