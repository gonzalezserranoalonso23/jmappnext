'use client';

import axios from 'axios';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UserDialog } from '@/components/user-dialog';
import { FormFilter } from '@/components/form-filter';
import { NavigationFrame } from '@/components/navigation-frame';
import { useIntersectionObserver } from '@/lib/use-intersection-observer';
import { useAuthStore } from '@/lib/auth-store';
import { useRouter } from 'next/navigation';
import { formatMexicoCityDateTime } from '@/lib/datetime';
import { useDeleteUserMutation, useUsersQuery } from '@/features/users/hooks/use-user-queries';
import type { SerializedUser } from '@/features/users/types';

export default function UsersPage() {
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SerializedUser | null>(null);
  const [query, setQuery] = useState('');
  const { token, user, validateStoredSession } = useAuthStore();
  const router = useRouter();
  const canLoadUsers = Boolean(token && user?.isAdmin);
  const {
    data: userPages,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useUsersQuery(query, canLoadUsers);
  const users = userPages?.pages.flatMap((page) => page.users) || [];
  const deleteUser = useDeleteUserMutation();
  const { elementRef: loadMoreRef, isIntersecting } = useIntersectionObserver<HTMLDivElement>({
    rootMargin: '160px',
  });

  useEffect(() => {
    validateStoredSession();
    if (!token || !user?.isAdmin) {
      router.replace('/login');
    }
  }, [router, token, user?.isAdmin, validateStoredSession]);

  useEffect(() => {
    if (isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isIntersecting]);

  const removeUser = async (item: SerializedUser) => {
    if (item.id === user?.id) return;
    if (!window.confirm(`¿Eliminar a ${item.fullName}?`)) return;
    try {
      await deleteUser.mutateAsync(item.id);
      toast.success('Usuario eliminado');
    } catch (error: unknown) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.error || 'No se pudo eliminar el usuario'
          : 'No se pudo eliminar el usuario',
      );
    }
  };

  const message = isLoading
    ? 'Cargando usuarios…'
    : isError
      ? axios.isAxiosError(error)
        ? error.response?.data?.error || 'No se pudieron cargar los usuarios'
        : 'No se pudieron cargar los usuarios'
      : users.length
        ? ''
        : 'No hay usuarios registrados.';

  return (
    <NavigationFrame>
      <div className="page-content-shell mx-auto w-full max-w-[1760px] px-3 py-8 sm:px-6 xl:px-8 xl:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <h1 className="mt-3 text-3xl font-semibold tracking-tight">Usuarios</h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setOpen(true);
              }}
              className="flex h-10 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#d71920] px-4 text-sm font-medium text-white hover:bg-[#a9141a] sm:w-auto"
            >
              <Plus size={16} /> Crear usuario
            </button>
          </div>
          <section className="mt-8 border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="font-semibold">Usuarios registrados</h2>
              <FormFilter query={query} onQueryChange={setQuery} placeholder="Buscar usuarios" />
            </div>
            {message && <p className="mt-5 text-sm text-[var(--muted-foreground)]">{message}</p>}
            <div className="mt-4 divide-y divide-[var(--border)]">
              {users.map((item) => (
                <article key={item.id} className="flex items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.fullName}</p>
                    <p className="mt-1 truncate text-sm text-[var(--muted-foreground)]">
                      @{item.username}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      Alta: {formatMexicoCityDateTime(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="mr-1 text-xs text-[#d71920]">
                      {item.isAdmin ? 'Admin' : 'Usuario'}
                    </span>
                    <button
                      type="button"
                      aria-label={`Editar a ${item.fullName}`}
                      onClick={() => {
                        setEditingUser(item);
                        setOpen(true);
                      }}
                      className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920]"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Borrar a ${item.fullName}`}
                      disabled={item.id === user?.id}
                      title={
                        item.id === user?.id
                          ? 'No puedes borrar tu propio usuario'
                          : 'Borrar usuario'
                      }
                      onClick={() => removeUser(item)}
                      className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {hasNextPage && <div ref={loadMoreRef} className="h-8" aria-hidden="true" />}
            {!message && !users.length && (
              <p className="mt-5 text-sm text-[var(--muted-foreground)]">
                {query ? 'No se encontraron usuarios.' : 'No hay usuarios registrados.'}
              </p>
            )}
          </section>
          <UserDialog open={open} editingUser={editingUser} onOpenChange={setOpen} />
        </div>
      </div>
    </NavigationFrame>
  );
}
