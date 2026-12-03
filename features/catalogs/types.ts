import type { InferSelectModel } from 'drizzle-orm';
import type { categories } from '@/db/schema';

/** Represents a category record returned from the database. */
export type Category = InferSelectModel<typeof categories>;

/** Represents the values submitted by the category form. */
export type CategoryForm = Pick<Category, 'name'>;
