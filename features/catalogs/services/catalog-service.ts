import { api } from '@/lib/axios';
import type { Category, CategoryForm } from '@/features/catalogs/types';

/** Retrieves all categories from the API. */
export type CategoryPage = { categories: Category[]; page: number; hasMore: boolean };

export async function getCategories(query = '', page = 1, limit = 10): Promise<CategoryPage> {
  const { data } = await api.get<CategoryPage>('/api/categories', {
    params: { query, page, limit },
  });
  return data;
}

/**
 * Creates a category using the submitted form values.
 *
 * @param values - Category form values to submit.
 * @returns The category created by the API.
 */
export async function createCategory(values: CategoryForm): Promise<Category> {
  const { data } = await api.post<{ category: Category }>('/api/categories', {
    name: values.name.trim(),
  });
  return data.category;
}
