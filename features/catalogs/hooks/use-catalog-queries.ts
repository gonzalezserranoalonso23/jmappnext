'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { getCategories } from '@/features/catalogs/services/catalog-service';
import type { Category, CategoryForm } from '@/features/catalogs/types';
import { useApiMutation } from '@/features/shared/hooks/use-api-mutation';

type CategoryResponse = { category: Category };

/** React Query keys used by catalog queries. */
export const catalogQueryKeys = {
  categories: ['catalogs', 'categories'],
};

/** Fetches categories and keeps the result in the React Query cache. */
export function useCategoriesQuery(query = '') {
  return useInfiniteQuery({
    queryKey: [...catalogQueryKeys.categories, query],
    queryFn: ({ pageParam }) => getCategories(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });
}

export function useCategoryOptionsQuery() {
  return useQuery({
    queryKey: [...catalogQueryKeys.categories, 'options'],
    queryFn: () => getCategories('', 1, 50),
  });
}

/** Creates a category and invalidates the cached category list on success. */
export function useCreateCategoryMutation() {
  return useApiMutation<CategoryResponse, CategoryForm>({
    method: 'POST',
    url: '/api/categories',
    invalidateQuery: catalogQueryKeys.categories,
  });
}

/** Updates a category and invalidates the cached category list on success. */
export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: CategoryForm }) => {
      const { data } = await api.put<CategoryResponse>(`/api/categories/${id}`, {
        name: values.name.trim(),
      });
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogQueryKeys.categories }),
  });
}

/** Deletes a category and invalidates the cached category list on success. */
export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/categories/${id}`);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogQueryKeys.categories }),
  });
}
