'use client';

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
} from '@/features/users/services/user-service';
import type { UserForm } from '@/features/users/types';

/** React Query keys used by user queries. */
export const userQueryKeys = {
  all: ['users'] as const,
};

/** Fetches users and keeps the result in the React Query cache. */
export function useUsersQuery(query = '', enabled = true) {
  return useInfiniteQuery({
    queryKey: [...userQueryKeys.all, query],
    queryFn: ({ pageParam }) => getUsers(query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    enabled,
  });
}

/** Creates a user and invalidates the cached user list on success. */
export function useCreateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: UserForm) => createUser(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userQueryKeys.all }),
  });
}

/** Updates a user and invalidates the cached user list on success. */
export function useUpdateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: UserForm }) => updateUser(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userQueryKeys.all }),
  });
}

/** Deletes a user and invalidates the cached user list on success. */
export function useDeleteUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userQueryKeys.all }),
  });
}
