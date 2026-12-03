import type { InferSelectModel } from 'drizzle-orm';
import type { products } from '@/db/schema';

/** Represents a product returned from the database or product API. */
export type Product = InferSelectModel<typeof products>;

export type ProductForm = {
  sku: string;
  name: string;
  stock: number;
  minStock: number;
  purchasePriceCents: number;
  priceCents: number;
  supplierId: string | null;
  categoryId: string | null;
};

/** Represents one product selected in a sale cart. */
export type SaleCartItem = { productId: string; quantity: number };
