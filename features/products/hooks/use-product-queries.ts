'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '@/features/products/services/product-service';
import type { ProductForm } from '@/features/products/types';

/** React Query keys used by product queries. */
export const productQueryKeys = { all: ['products'] as const };

/** Fetches products and keeps them in the React Query cache. */
export function useProductsQuery(query = '') {
  return useInfiniteQuery({
    queryKey: [...productQueryKeys.all, query],
    queryFn: ({ pageParam }) => getProducts(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ProductForm) => createProduct(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productQueryKeys.all }),
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: ProductForm }) => updateProduct(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productQueryKeys.all }),
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productQueryKeys.all }),
  });
}
