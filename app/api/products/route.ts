import { asc, sql } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { products } from '@/db/schema';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { mockProducts } from '@/lib/mock-data';
import { verifyAdminRequest } from '@/lib/auth';
import { parseBody, productSchema } from '@/lib/validation';
import { getPagination, paginate } from '@/lib/pagination';

export const GET = withErrorHandling(async (request: Request) => {
  const pagination = getPagination(request, 10);
  const query = new URL(request.url).searchParams.get('query')?.trim() || '';
  const normalizedQuery = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (!hasPostgres()) {
    const filtered = normalizedQuery
      ? mockProducts.filter((product) =>
          [product.sku, product.name].some((value) =>
            value
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .toLowerCase()
              .includes(normalizedQuery),
          ),
        )
      : mockProducts;
    const result = paginate(filtered, pagination);
    return Response.json({ products: result.items, ...result, mode: 'mock' });
  }
  const records = await getDb()
    .select()
    .from(products)
    .where(
      query
        ? sql`translate(lower(${products.sku}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`} OR translate(lower(${products.name}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`
        : undefined,
    )
    .orderBy(asc(products.name))
    .limit(pagination.limit)
    .offset(pagination.offset);
  return Response.json({
    products: records,
    page: pagination.page,
    limit: pagination.limit,
    hasMore: records.length === pagination.limit,
    mode: 'postgresql',
  });
});
export const POST = withErrorHandling(async (request: Request) => {
  if (!(await verifyAdminRequest(request)))
    return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
  const input = parseBody(productSchema, await request.json());
  if (!input)
    return Response.json({ error: 'Los datos del producto son inválidos' }, { status: 400 });
  if (!hasPostgres())
    return Response.json(
      {
        product: {
          id: `product-${Date.now()}`,
          sku: input.sku,
          name: input.name,
          stock: input.stock,
          minStock: input.minStock,
          priceCents: input.priceCents,
        },
        mode: 'mock',
      },
      { status: 201 },
    );
  const [product] = await getDb().insert(products).values(input).returning();
  return Response.json({ product, mode: 'postgresql' }, { status: 201 });
});

export function PUT() {
  return methodNotAllowed(['GET', 'POST']);
}
export function DELETE() {
  return methodNotAllowed(['GET', 'POST']);
}
