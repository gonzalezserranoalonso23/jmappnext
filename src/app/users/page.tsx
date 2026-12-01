"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuthStore } from "@/lib/auth-store";
import { api } from "@/lib/axios";

type User = { id: string; fullName: string; username: string; isAdmin: boolean; createdAt: string };
type UserForm = { fullName: string; username: string; password: string; isAdmin: boolean };
const initialValues: UserForm = { fullName: "", username: "", password: "", isAdmin: false };

export default function UsersPage() {
  const { token, user, validateStoredSession } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [message, setMessage] = useState("Cargando usuarios…");

  useEffect(() => {
    const finish = () => setHydrated(true);
    if (useAuthStore.persist.hasHydrated()) finish();
    const unsubscribe = useAuthStore.persist.onFinishHydration(finish);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    validateStoredSession();
    if (!token) { setMessage("Inicia sesión para administrar usuarios."); return; }
    api.get<{ users: User[] }>("/api/users").then(({ data }) => {
      setUsers(data.users);
      setMessage(data.users.length ? "" : "No hay usuarios registrados.");
    }).catch((error: unknown) => setMessage(axios.isAxiosError(error) ? error.response?.data?.error || "No se pudieron cargar los usuarios" : "No se pudieron cargar los usuarios"));
  }, [hydrated, token, validateStoredSession]);

  async function createUser(values: UserForm, resetForm: () => void) {
    try {
      const { data } = await api.post<{ user: User }>("/api/users", values);
      setUsers((current) => [data.user, ...current]);
      resetForm(); setMessage(""); toast.success("Usuario creado correctamente");
    } catch (error: unknown) {
      toast.error(axios.isAxiosError(error) ? error.response?.data?.error || "No se pudo crear el usuario" : "No se pudo crear el usuario");
    }
  }

  if (!hydrated) return <main className="min-h-screen bg-[#080808] px-4 py-10 text-[#f4f4f4]"><div className="mx-auto max-w-5xl">Cargando sesión…</div></main>;
  return <main className="min-h-screen bg-[#080808] px-4 py-10 text-[#f4f4f4] sm:px-8"><div className="mx-auto max-w-5xl"><p className="text-sm text-[#929292]">JM Control Panel / Administración</p><div className="mt-3 flex flex-col justify-between gap-4 border-b border-[#262626] pb-6 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-semibold tracking-tight">Usuarios</h1><p className="mt-2 text-sm text-[#929292]">Gestiona accesos sin exponer contraseñas.</p></div><span className="text-sm text-[#929292]">{user?.isAdmin ? "Administrador" : "Acceso restringido"}</span></div><div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]"><Formik initialValues={initialValues} validate={(values) => ({ ...(values.fullName.trim().length < 2 ? { fullName: "Escribe el nombre completo" } : {}), ...(values.username.trim().length < 3 ? { username: "Mínimo 3 caracteres" } : {}), ...(values.password.length < 8 ? { password: "Mínimo 8 caracteres" } : {}) })} onSubmit={(values, { resetForm, setSubmitting }) => createUser(values, resetForm).finally(() => setSubmitting(false))}>{({ isSubmitting }) => <Form className="border border-[#262626] bg-[#0b0b0b] p-5"><h2 className="font-semibold">Nuevo usuario</h2><div className="mt-5 grid gap-4"><div><Field name="fullName" placeholder="Nombre completo" className="h-10 w-full rounded-md border border-[#262626] bg-[#111] px-3 text-sm outline-none focus:border-[#d71920]" /><ErrorMessage name="fullName" component="p" className="mt-1 text-xs text-[#f87171]" /></div><div><Field name="username" placeholder="Usuario" className="h-10 w-full rounded-md border border-[#262626] bg-[#111] px-3 text-sm outline-none focus:border-[#d71920]" /><ErrorMessage name="username" component="p" className="mt-1 text-xs text-[#f87171]" /></div><div><Field name="password" type="password" placeholder="Contraseña (mínimo 8)" className="h-10 w-full rounded-md border border-[#262626] bg-[#111] px-3 text-sm outline-none focus:border-[#d71920]" /><ErrorMessage name="password" component="p" className="mt-1 text-xs text-[#f87171]" /></div><label className="flex items-center gap-2 text-sm text-[#929292]"><Field name="isAdmin" type="checkbox" /> Administrador</label><button type="submit" disabled={!token || !user?.isAdmin || isSubmitting} className="h-10 rounded-md bg-[#d71920] text-sm font-medium text-white hover:bg-[#a9141a] disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? "Guardando…" : "Crear usuario"}</button></div></Form>}</Formik><section className="border border-[#262626] bg-[#0b0b0b] p-5"><h2 className="font-semibold">Usuarios registrados</h2>{message && <p className="mt-5 text-sm text-[#929292]">{message}</p>}<div className="mt-4 divide-y divide-[#262626]">{users.map((item) => <article key={item.id} className="flex items-center justify-between py-4"><div><p className="font-medium">{item.fullName}</p><p className="mt-1 text-sm text-[#929292]">@{item.username}</p></div><span className="text-xs text-[#d71920]">{item.isAdmin ? "Admin" : "Usuario"}</span></article>)}</div></section></div></div></main>;
}
