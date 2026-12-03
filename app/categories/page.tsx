'use client';

import axios from 'axios';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CategoryDialog } from '@/components/category-dialog';
import { FormFilter } from '@/components/form-filter';
import { NavigationFrame } from '@/components/navigation-frame';
import { useIntersectionObserver } from '@/lib/use-intersection-observer';
import {
  useCategoriesQuery,
  useDeleteCategoryMutation,
} from '@/features/catalogs/hooks/use-catalog-queries';
import type { Category } from '@/features/catalogs/types';

export default function CategoriesPage() {
  const [open, setOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [query, setQuery] = useState('');
  const {
    data: categoryPages,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useCategoriesQuery(query);
  const categories = categoryPages?.pages.flatMap((page) => page.categories) || [];
  const deleteCategory = useDeleteCategoryMutation();
  const { elementRef: loadMoreRef, isIntersecting } = useIntersectionObserver<HTMLLIElement>({
    rootMargin: '160px',
  });
  useEffect(() => {
    if (isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isIntersecting]);

  const removeCategory = async (category: Category) => {
    if (!window.confirm(`¿Eliminar la categoría ${category.name}?`)) return;
    try {
      await deleteCategory.mutateAsync(category.id);
      toast.success('Categoría eliminada');
    } catch (error: unknown) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.error || 'No se pudo eliminar la categoría'
          : 'No se pudo eliminar la categoría',
      );
    }
  };

  return (
    <NavigationFrame adminOnly>
      <div className="page-content-shell mx-auto max-w-5xl px-3 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
          <h1 className="text-3xl font-semibold">Categorías</h1>
          <button
            type="button"
            onClick={() => {
              setEditingCategory(null);
              setOpen(true);
            }}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#d71920] px-4 text-sm font-medium text-white sm:w-auto"
          >
            <Plus size={16} />
            Nueva categoría
          </button>
        </div>
        <section className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-semibold">Categorías registradas</h2>
            <FormFilter query={query} onQueryChange={setQuery} placeholder="Buscar categorías" />
          </div>
          {isLoading ? (
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">Cargando…</p>
          ) : isError ? (
            <p className="mt-4 text-sm text-[#d71920]">No se pudieron cargar las categorías.</p>
          ) : categories.length ? (
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex min-w-0 items-center justify-between gap-3 py-3 text-sm font-medium"
                >
                  <span className="min-w-0 truncate">{category.name}</span>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      aria-label={`Editar categoría ${category.name}`}
                      title="Editar categoría"
                      onClick={() => {
                        setEditingCategory(category);
                        setOpen(true);
                      }}
                      className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920]"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Borrar categoría ${category.name}`}
                      title="Borrar categoría"
                      disabled={deleteCategory.isPending}
                      onClick={() => removeCategory(category)}
                      className="rounded-md p-2 text-[var(--muted-foreground)] hover:bg-[#fff0f1] hover:text-[#d71920] disabled:cursor-wait disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
              {hasNextPage && <li ref={loadMoreRef} className="h-8" aria-hidden="true" />}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">
              {query ? 'No se encontraron categorías.' : 'No hay categorías registradas.'}
            </p>
          )}
        </section>
        <CategoryDialog open={open} editingCategory={editingCategory} onOpenChange={setOpen} />
      </div>
    </NavigationFrame>
  );
}
