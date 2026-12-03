import { asc, or, sql } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { suppliers } from '@/db/schema';
import { verifyAdminRequest } from '@/lib/auth';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { parseBody, supplierSchema } from '@/lib/validation';
import { getPagination } from '@/lib/pagination';

export const GET = withErrorHandling(async (request: Request) => {
  const pagination = getPagination(request, 10);
  const query = new URL(request.url).searchParams.get('query')?.trim() || '';
  const normalizedQuery = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (!hasPostgres())
    return Response.json({ suppliers: [], page: pagination.page, limit: pagination.limit, hasMore: false, mode: 'mock' });
  const where = query
    ? or(
        sql`translate(lower(${suppliers.name}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`,
        sql`translate(lower(${suppliers.contact}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`,
        sql`translate(lower(${suppliers.phone}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`,
        sql`translate(lower(${suppliers.orderDay}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`,
        sql`translate(lower(${suppliers.deliveryDay}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`,
      )
    : undefined;
  const records = await getDb()
    .select()
    .from(suppliers)
    .where(where)
    .orderBy(asc(suppliers.name))
    .limit(pagination.limit)
    .offset(pagination.offset);
  return Response.json({
    suppliers: records,
    page: pagination.page,
    limit: pagination.limit,
    hasMore: records.length === pagination.limit,
    mode: 'postgresql',
  });
});

export const POST = withErrorHandling(async (request: Request) => {
  if (!(await verifyAdminRequest(request)))
    return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
  const input = parseBody(supplierSchema, await request.json());
  if (!input)
    return Response.json({ error: 'Los datos del proveedor son inválidos' }, { status: 400 });
  if (!hasPostgres())
    return Response.json(
      { supplier: { id: `supplier-${Date.now()}`, ...input }, mode: 'mock' },
      { status: 201 },
    );
  const [supplier] = await getDb().insert(suppliers).values(input).returning();
  return Response.json({ supplier, mode: 'postgresql' }, { status: 201 });
});

export function PUT() {
  return methodNotAllowed(['GET', 'POST']);
}
export function DELETE() {
  return methodNotAllowed(['GET', 'POST']);
}
