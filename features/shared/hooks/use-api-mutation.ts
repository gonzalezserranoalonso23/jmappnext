'use client';

import type { QueryKey } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Method } from 'axios';
import { api } from '@/lib/axios';

interface ApiMutationOptions<TParams> {
  method: Method;
  url: string | ((params: TParams) => string);
  invalidateQuery: QueryKey;
}

/** Executes a typed API mutation and invalidates the configured query on success. */
export function useApiMutation<TResponse, TParams>({
  method,
  url,
  invalidateQuery,
}: ApiMutationOptions<TParams>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: TParams): Promise<TResponse> => {
      const response = await api.request<TResponse>({
        method,
        url: typeof url === 'function' ? url(params) : url,
        data: params,
      });
      return response.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invalidateQuery }),
  });
}
