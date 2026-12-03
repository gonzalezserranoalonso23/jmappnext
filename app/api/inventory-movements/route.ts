import { desc, eq } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { inventoryMovements } from '@/db/schema';
import { getBearerToken, verifyToken } from '@/lib/auth';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { getPagination } from '@/lib/pagination';

export const GET = withErrorHandling(async (request: Request) => {
  const pagination = getPagination(request);
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: 'Autenticación requerida' }, { status: 401 });
  try {
    await verifyToken(token);
  } catch {
    return Response.json({ error: 'Sesión inválida' }, { status: 401 });
  }
  if (!hasPostgres())
    return Response.json({ movements: [], page: pagination.page, limit: pagination.limit, hasMore: false, mode: 'mock' });
  const productId = new URL(request.url).searchParams.get('productId');
  const movements = await getDb()
    .select()
    .from(inventoryMovements)
    .where(productId ? eq(inventoryMovements.productId, productId) : undefined)
    .orderBy(desc(inventoryMovements.createdAt))
    .limit(pagination.limit)
    .offset(pagination.offset);
  return Response.json({
    movements,
    page: pagination.page,
    limit: pagination.limit,
    hasMore: movements.length === pagination.limit,
    mode: 'postgresql',
  });
});

export function POST() {
  return methodNotAllowed(['GET']);
}
export function PUT() {
  return methodNotAllowed(['GET']);
}
export function DELETE() {
  return methodNotAllowed(['GET']);
}
