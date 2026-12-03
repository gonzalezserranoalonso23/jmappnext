import type { InferSelectModel } from 'drizzle-orm';
import type { suppliers } from '@/db/schema';

/** Represents a supplier record returned from the database. */
export type Supplier = InferSelectModel<typeof suppliers>;

/** Represents the values submitted by the supplier form. */
export type SupplierForm = {
  name: string;
  contact: string;
  phone: string;
  orderDay: string;
  deliveryDay: string;
};
