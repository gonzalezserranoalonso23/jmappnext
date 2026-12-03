import { asc, sql } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { categories } from '@/db/schema';
import { verifyAdminRequest } from '@/lib/auth';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { parseBody, categorySchema } from '@/lib/validation';
import { getPagination } from '@/lib/pagination';

export const GET = withErrorHandling(async (request: Request) => {
  const pagination = getPagination(request, 10);
  const query = new URL(request.url).searchParams.get('query')?.trim() || '';
  const normalizedQuery = query
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (!hasPostgres())
    return Response.json({
      categories: [],
      page: pagination.page,
      limit: pagination.limit,
      hasMore: false,
      mode: 'mock',
    });
  const records = await getDb()
    .select()
    .from(categories)
    .where(
      query
        ? sql`translate(lower(${categories.name}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`
        : undefined,
    )
    .orderBy(asc(categories.name))
    .limit(pagination.limit)
    .offset(pagination.offset);
  return Response.json({
    categories: records,
    page: pagination.page,
    limit: pagination.limit,
    hasMore: records.length === pagination.limit,
    mode: 'postgresql',
  });
});

export const POST = withErrorHandling(async (request: Request) => {
  if (!(await verifyAdminRequest(request)))
    return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
  const input = parseBody(categorySchema, await request.json());
  if (!input)
    return Response.json({ error: 'El nombre de la categoría es obligatorio' }, { status: 400 });
  if (!hasPostgres())
    return Response.json(
      { category: { id: `category-${Date.now()}`, ...input }, mode: 'mock' },
      { status: 201 },
    );
  const [category] = await getDb().insert(categories).values(input).returning();
  return Response.json({ category, mode: 'postgresql' }, { status: 201 });
});

export function PUT() {
  return methodNotAllowed(['GET', 'POST']);
}
export function DELETE() {
  return methodNotAllowed(['GET', 'POST']);
}
