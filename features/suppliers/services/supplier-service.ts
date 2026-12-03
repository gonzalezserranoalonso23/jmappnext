import { api } from '@/lib/axios';
import type { Supplier, SupplierForm } from '@/features/suppliers/types';

/** Retrieves all suppliers from the API. */
export type SupplierPage = { suppliers: Supplier[]; page: number; hasMore: boolean };

export async function getSuppliers(query = '', page = 1, limit = 10): Promise<SupplierPage> {
  const { data } = await api.get<SupplierPage>('/api/suppliers', {
    params: { query, page, limit },
  });
  return data;
}

/**
 * Creates a supplier after normalizing optional text fields.
 *
 * @param values - Supplier form values to submit.
 * @returns The supplier created by the API.
 */
export async function createSupplier(values: SupplierForm): Promise<Supplier> {
  const { data } = await api.post<{ supplier: Supplier }>('/api/suppliers', {
    name: values.name.trim(),
    contact: values.contact.trim() || null,
    phone: values.phone.trim() || null,
    orderDay: values.orderDay.trim() || null,
    deliveryDay: values.deliveryDay.trim() || null,
    isActive: true,
  });
  return data.supplier;
}
