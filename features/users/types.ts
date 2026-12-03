import type { InferSelectModel } from 'drizzle-orm';
import type { users } from '@/db/schema';

/** Represents a user record returned from the database. */
export type User = InferSelectModel<typeof users>;

/** Represents a user that can be safely returned to a client. */
export type PublicUser = Omit<User, 'passwordHash'>;

/** Represents a user serialized in an API response. */
export type SerializedUser = Omit<PublicUser, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

/** Represents a schedule row submitted by the user form. */
export type UserScheduleForm = {
  enabled: boolean;
  entryTime: string;
  exitTime: string;
};

/** Represents the values submitted by the user form. */
export type UserForm = {
  fullName: string;
  username: string;
  password: string;
  isAdmin: boolean;
  isScheduled: boolean;
  schedules: UserScheduleForm[];
};
