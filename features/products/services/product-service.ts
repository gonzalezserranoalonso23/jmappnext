import { api } from '@/lib/axios';
import type { Product, ProductForm } from '@/features/products/types';

type ProductPage = { products: Product[]; page: number; hasMore: boolean };

/** Retrieves products available for sale selection. */
export async function getProducts(query = '', page = 1): Promise<ProductPage> {
  const { data } = await api.get<ProductPage>('/api/products', {
    params: { query, page, limit: 10 },
  });
  return data;
}

export async function createProduct(values: ProductForm): Promise<Product> {
  const { data } = await api.post<{ product: Product }>('/api/products', values);
  return data.product;
}

export async function updateProduct(id: string, values: ProductForm): Promise<Product> {
  const { data } = await api.put<{ product: Product }>(`/api/products/${id}`, values);
  return data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  await api.delete(`/api/products/${id}`);
}
