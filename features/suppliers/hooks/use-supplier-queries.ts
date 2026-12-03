'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { getSuppliers } from '@/features/suppliers/services/supplier-service';
import type { Supplier, SupplierForm } from '@/features/suppliers/types';
import { useApiMutation } from '@/features/shared/hooks/use-api-mutation';

type SupplierResponse = { supplier: Supplier };

/** React Query keys used by supplier queries. */
export const supplierQueryKeys = {
  all: ['suppliers'] as const,
};

/** Fetches suppliers and keeps the result in the React Query cache. */
export function useSuppliersQuery(query = '') {
  return useInfiniteQuery({
    queryKey: [...supplierQueryKeys.all, query],
    queryFn: ({ pageParam }) => getSuppliers(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });
}

export function useSupplierOptionsQuery() {
  return useQuery({
    queryKey: [...supplierQueryKeys.all, 'options'],
    queryFn: () => getSuppliers('', 1, 50),
  });
}

/** Creates a supplier and invalidates the cached supplier list on success. */
export function useCreateSupplierMutation() {
  return useApiMutation<SupplierResponse, SupplierForm>({
    method: 'POST',
    url: '/api/suppliers',
    invalidateQuery: supplierQueryKeys.all,
  });
}

/** Updates a supplier and invalidates the cached supplier list on success. */
export function useUpdateSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: SupplierForm }) => {
      const { data } = await api.put<SupplierResponse>(`/api/suppliers/${id}`, {
        name: values.name.trim(),
        contact: values.contact.trim() || null,
        phone: values.phone.trim() || null,
        orderDay: values.orderDay.trim() || null,
        deliveryDay: values.deliveryDay.trim() || null,
        isActive: true,
      });
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierQueryKeys.all }),
  });
}

/** Deletes a supplier and invalidates the cached supplier list on success. */
export function useDeleteSupplierMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/suppliers/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supplierQueryKeys.all }),
  });
}
