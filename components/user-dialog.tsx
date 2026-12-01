"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";
import { api } from "@/lib/axios";
import { useUiStore } from "@/lib/ui-store";

const daysOfWeek = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
type ScheduleForm = { enabled: boolean; entryTime: string; exitTime: string };
export type UserForm = { fullName: string; username: string; password: string; isAdmin: boolean; isScheduled: boolean; schedules: ScheduleForm[] };
export type CreatedUser = { id: string; fullName: string; username: string; isAdmin: boolean; createdAt: string };

const initialValues: UserForm = { fullName: "", username: "", password: "", isAdmin: false, isScheduled: false, schedules: daysOfWeek.map(() => ({ enabled: false, entryTime: "08:00", exitTime: "17:00" })) };

export function UserDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (open: boolean) => void; onCreated: (user: CreatedUser) => void }) {
  const dark = useUiStore((state) => state.theme === "dark");
  const surface = dark ? "border-[#442124] bg-[#0b0b0b] text-[#f4f4f4]" : "border-[#e5e5e5] bg-white text-[#111]";
  const field = dark ? "border-[#262626] bg-[#111]" : "border-[#d8d8d8] bg-white";
  const muted = dark ? "text-[#929292]" : "text-[#666]";
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
      <Dialog.Content className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border p-6 shadow-[0_9px_22px_rgba(85,20,24,.3)] max-sm:top-4 max-sm:translate-y-0 ${surface}`}>
        <div className="flex items-start justify-between gap-4">
          <div><Dialog.Title className="text-lg font-semibold">Crear usuario</Dialog.Title><Dialog.Description className={`mt-2 text-sm ${muted}`}>Agrega una cuenta para acceder al panel.</Dialog.Description></div>
          <Dialog.Close aria-label="Cerrar" className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`}><X size={17} /></Dialog.Close>
        </div>
        <Formik initialValues={initialValues} validate={(values) => ({ ...(values.fullName.trim().length < 2 ? { fullName: "Escribe el nombre completo" } : {}), ...(values.username.trim().length < 3 ? { username: "Mínimo 3 caracteres" } : {}), ...(values.password.length < 8 ? { password: "Mínimo 8 caracteres" } : {}) })} onSubmit={async (values, { resetForm, setSubmitting }) => {
          try {
            const { schedules, ...userValues } = values;
            const { data } = await api.post<{ user: CreatedUser }>("/api/users", { ...userValues, schedules: schedules.flatMap((schedule, dayOfWeek) => schedule.enabled ? [{ dayOfWeek, entryTime: schedule.entryTime, exitTime: schedule.exitTime }] : []) });
            onCreated(data.user); resetForm(); onOpenChange(false); toast.success("Usuario creado correctamente");
          } catch (error: unknown) { toast.error(axios.isAxiosError(error) ? error.response?.data?.error || "No se pudo crear el usuario" : "No se pudo crear el usuario"); }
          finally { setSubmitting(false); }
        }}>
          {({ isSubmitting }) => <Form className="mt-6 grid gap-4">
            <label className="text-sm font-medium">Nombre completo<Field name="fullName" placeholder="Nombre completo" className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`} /><ErrorMessage name="fullName" component="p" className="mt-1 text-xs text-[#f87171]" /></label>
            <label className="text-sm font-medium">Usuario<Field name="username" placeholder="usuario" className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`} /><ErrorMessage name="username" component="p" className="mt-1 text-xs text-[#f87171]" /></label>
            <label className="text-sm font-medium">Contraseña<Field name="password" type="password" placeholder="Mínimo 8 caracteres" className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`} /><ErrorMessage name="password" component="p" className="mt-1 text-xs text-[#f87171]" /></label>
            <label className={`flex items-center gap-2 text-sm ${muted}`}><Field name="isAdmin" type="checkbox" /> Administrador</label>
            <label className={`flex items-center gap-2 text-sm ${muted}`}><Field name="isScheduled" type="checkbox" /> Tiene horario programado</label>
            <div className="rounded-md border border-[var(--border)] p-3">
              <p className={`mb-3 text-sm font-medium ${muted}`}>Horario semanal</p>
              <div className="grid gap-2">
                {daysOfWeek.map((day, index) => <div key={day} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 text-sm">
                  <label className={`flex items-center gap-2 ${muted}`}><Field name={`schedules[${index}].enabled`} type="checkbox" /> {day}</label>
                  <Field name={`schedules[${index}].entryTime`} type="time" className={`h-9 rounded-md border px-2 text-sm ${field}`} />
                  <Field name={`schedules[${index}].exitTime`} type="time" className={`h-9 rounded-md border px-2 text-sm ${field}`} />
                </div>)}
              </div>
            </div>
            <div className="mt-2 flex justify-end gap-2"><Dialog.Close type="button" className={`rounded-md px-3 py-2 text-sm ${muted} hover:text-[#d71920]`}>Cancelar</Dialog.Close><button type="submit" disabled={isSubmitting} className="rounded-md bg-[#d71920] px-4 py-2 text-sm font-medium text-white hover:bg-[#a9141a] disabled:cursor-wait disabled:opacity-60">{isSubmitting ? "Guardando…" : "Crear usuario"}</button></div>
          </Form>}
        </Formik>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
