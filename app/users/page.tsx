"use client";

import axios from "axios";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/axios";
import { UserDialog, type CreatedUser } from "@/components/user-dialog";
import { NavigationFrame } from "@/components/navigation-frame";
import { useAuthStore } from "@/lib/auth-store";
import { useRouter } from "next/navigation";
import { formatMexicoCityDateTime } from "@/lib/datetime";

export default function UsersPage() {
  const [users, setUsers] = useState<CreatedUser[]>([]);
  const [message, setMessage] = useState("Cargando usuarios…");
  const [open, setOpen] = useState(false);
  const { token, user, validateStoredSession } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    validateStoredSession();
    if (!token || !user?.isAdmin) { router.replace("/login"); return; }
    api.get<{ users: CreatedUser[] }>("/api/users").then(({ data }) => {
      setUsers(data.users);
      setMessage(data.users.length ? "" : "No hay usuarios registrados.");
    }).catch((error: unknown) => setMessage(axios.isAxiosError(error) ? error.response?.data?.error || "No se pudieron cargar los usuarios" : "No se pudieron cargar los usuarios"));
  }, [router, token, user?.isAdmin, validateStoredSession]);

  return <NavigationFrame><div className="page-content-shell mx-auto w-full max-w-[1760px] px-3 py-8 sm:px-6 xl:px-8 xl:py-12"><div className="mx-auto max-w-5xl">
    <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end"><div><h1 className="mt-3 text-3xl font-semibold tracking-tight">Usuarios</h1><p className="mt-2 text-sm text-[var(--muted-foreground)]">Gestiona los accesos del panel.</p></div><button type="button" onClick={() => setOpen(true)} className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#d71920] px-4 text-sm font-medium text-white hover:bg-[#a9141a]"><Plus size={16} /> Crear usuario</button></div>
    <section className="mt-8 border border-[var(--border)] bg-[var(--card)] p-5"><h2 className="font-semibold">Usuarios registrados</h2>{message && <p className="mt-5 text-sm text-[var(--muted-foreground)]">{message}</p>}<div className="mt-4 divide-y divide-[var(--border)]">{users.map((item) => <article key={item.id} className="flex items-center justify-between py-4"><div><p className="font-medium">{item.fullName}</p><p className="mt-1 text-sm text-[var(--muted-foreground)]">@{item.username}</p><p className="mt-1 text-xs text-[var(--muted-foreground)]">Alta: {formatMexicoCityDateTime(item.createdAt)}</p></div><span className="text-xs text-[#d71920]">{item.isAdmin ? "Admin" : "Usuario"}</span></article>)}</div></section>
    <UserDialog open={open} onOpenChange={setOpen} onCreated={(user) => { setUsers((current) => [user, ...current]); setMessage(""); }} />
  </div></div></NavigationFrame>;
}
