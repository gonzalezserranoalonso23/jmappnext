import type { PublicUser, User } from '@/features/users/types';

/** Removes private authentication data before exposing a user to the client. */
export function toPublicUser(user: User): PublicUser {
  const publicUser = { ...user } as PublicUser & { passwordHash?: string };
  delete publicUser.passwordHash;
  return publicUser;
}
