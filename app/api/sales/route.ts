import { and, desc, eq, gte, inArray, lt, sql } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { inventoryMovements, products, saleItems, sales } from '@/db/schema';
import { getBearerToken, verifyToken } from '@/lib/auth';
import { ApiError, methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { createMockBulkSale, createMockSale, mockSales } from '@/lib/mock-data';
import { parseBody, saleSchema } from '@/lib/validation';
import { getPagination, paginate } from '@/lib/pagination';

async function authenticate(request: Request) {
  const token = getBearerToken(request);
  if (!token) throw new ApiError(401, 'Autenticación requerida');
  try {
    return await verifyToken(token);
  } catch {
    throw new ApiError(401, 'Sesión inválida');
  }
}

export const GET = withErrorHandling(async (request: Request) => {
  await authenticate(request);
  const pagination = getPagination(request);
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  if (!hasPostgres()) {
    const filteredSales = mockSales.filter((sale) => {
      const saleDate = sale.createdAt.slice(0, 10);
      return (!from || saleDate >= from) && (!to || saleDate <= to);
    });
    const result = paginate(filteredSales, pagination);

    return Response.json({ sales: result.items, ...result, mode: 'mock' });
  }

  const db = getDb();
  const filters = [];

  if (from) {
    filters.push(gte(sales.createdAt, new Date(`${from}T00:00:00`)));
  }

  if (to) {
    const endDate = new Date(`${to}T00:00:00`);
    endDate.setDate(endDate.getDate() + 1);
    filters.push(lt(sales.createdAt, endDate));
  }

  const records = await db
    .select()
    .from(sales)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(sales.createdAt))
    .limit(pagination.limit)
    .offset(pagination.offset);
  if (!records.length)
    return Response.json({ sales: [], page: pagination.page, limit: pagination.limit, hasMore: false, mode: 'postgresql' });
  const items = await db
    .select()
    .from(saleItems)
    .where(
      inArray(
        saleItems.saleId,
        records.map((sale) => sale.id),
      ),
    );
  return Response.json({
    sales: records.map((sale) => ({
      ...sale,
      items: items.filter((item) => item.saleId === sale.id),
    })),
    page: pagination.page,
    limit: pagination.limit,
    hasMore: records.length === pagination.limit,
    mode: 'postgresql',
  });
});

export const POST = withErrorHandling(async (request: Request) => {
  const user = await authenticate(request);
  const input = parseBody(saleSchema, await request.json());
  if (!input)
    return Response.json(
      { error: 'La venta debe incluir un producto o una lista de productos válida' },
      { status: 400 },
    );
  const items =
    'items' in input ? input.items : [{ productId: input.productId, quantity: input.quantity }];
  const { paymentMethod } = input;

  if (!hasPostgres()) {
    try {
      const sale =
        'items' in input
          ? createMockBulkSale({ items, paymentMethod, userId: user.id })
          : createMockSale({
              productId: input.productId,
              quantity: input.quantity,
              paymentMethod,
              userId: user.id,
            });
      return Response.json({ ok: true, sale, mode: 'mock' }, { status: 201 });
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : 'No se pudo registrar la venta' },
        { status: 409 },
      );
    }
  }

  const db = getDb();
  const sale = await db.transaction(async (tx) => {
    const resolvedItems = [] as Array<{
      productId: string;
      quantity: number;
      unitPriceCents: number;
      totalCents: number;
    }>;
    for (const item of items) {
      const [product] = await tx
        .select({
          id: products.id,
          name: products.name,
          stock: products.stock,
          priceCents: products.priceCents,
        })
        .from(products)
        .where(eq(products.id, item.productId))
        .limit(1);
      if (!product) throw new ApiError(404, 'Producto no encontrado');
      if (product.stock < item.quantity)
        throw new ApiError(409, `Stock insuficiente para ${product.name}`);
      const totalCents = product.priceCents * item.quantity;
      const [updated] = await tx
        .update(products)
        .set({ stock: sql`${products.stock} - ${item.quantity}`, updatedAt: new Date() })
        .where(eq(products.id, product.id))
        .returning({ id: products.id });
      if (!updated) throw new ApiError(409, 'No se pudo actualizar el inventario');
      resolvedItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
        totalCents,
      });
    }
    const totalCents = resolvedItems.reduce((sum, item) => sum + item.totalCents, 0);
    const [created] = await tx
      .insert(sales)
      .values({ userId: user.id, paymentMethod, subtotalCents: totalCents, totalCents })
      .returning();
    await tx
      .insert(saleItems)
      .values(resolvedItems.map((item) => ({ saleId: created.id, ...item })));
    await tx.insert(inventoryMovements).values(
      resolvedItems.map((item) => ({
        productId: item.productId,
        movementType: 'ISSUE' as const,
        paymentMethod,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
        totalCents: item.totalCents,
        userId: user.id,
      })),
    );
    return { ...created, items: resolvedItems };
  });
  return Response.json({ ok: true, sale, mode: 'postgresql' }, { status: 201 });
});

export function PUT() {
  return methodNotAllowed(['GET', 'POST']);
}
export function DELETE() {
  return methodNotAllowed(['GET', 'POST']);
}
