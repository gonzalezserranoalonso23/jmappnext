import { api } from '@/lib/axios';
import type { SerializedUser, UserForm } from '@/features/users/types';

type UserListResponse = {
  users: SerializedUser[];
  page: number;
  hasMore: boolean;
};

type UserResponse = {
  user: SerializedUser;
};

type UserPayload = Omit<UserForm, 'schedules'> & {
  schedules: Array<{
    dayOfWeek: number;
    entryTime: string;
    exitTime: string;
  }>;
};

function toUserPayload(values: UserForm): UserPayload {
  const { schedules, ...userValues } = values;

  return {
    ...userValues,
    schedules: schedules.flatMap((schedule, dayOfWeek) =>
      schedule.enabled
        ? [{ dayOfWeek, entryTime: schedule.entryTime, exitTime: schedule.exitTime }]
        : [],
    ),
  };
}

/** Retrieves all users from the API. */
export async function getUsers(query = '', page = 1): Promise<UserListResponse> {
  const { data } = await api.get<UserListResponse>('/api/users', {
    params: { query, page, limit: 10 },
  });
  return data;
}

/** Creates a user using the submitted form values. */
export async function createUser(values: UserForm): Promise<SerializedUser> {
  const { data } = await api.post<UserResponse>('/api/users', toUserPayload(values));
  return data.user;
}

/** Updates a user using the submitted form values. */
export async function updateUser(id: string, values: UserForm): Promise<SerializedUser> {
  const { data } = await api.put<UserResponse>(`/api/users/${id}`, toUserPayload(values));
  return data.user;
}

/** Deletes a user by identifier. */
export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/api/users/${id}`);
}
