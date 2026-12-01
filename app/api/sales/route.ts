import { eq, sql } from "drizzle-orm";
import { getDb, hasPostgres } from "@/db";
import { inventoryMovements, products, saleItems, sales } from "@/db/schema";
import { getBearerToken, verifyToken } from "@/lib/auth";
import { ApiError, methodNotAllowed, withErrorHandling } from "@/lib/handle-errors";
import { createMockSale } from "@/lib/mock-data";
import { parseBody, saleSchema } from "@/lib/validation";

export const POST = withErrorHandling(async (request: Request) => {
  const body = await request.json();
  const input = parseBody(saleSchema, body);
  if (!input) return Response.json({ error: "Producto, cantidad y método de pago son inválidos" }, { status: 400 });
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: "Autenticación requerida" }, { status: 401 });
  try { await verifyToken(token); } catch { return Response.json({ error: "Sesión inválida" }, { status: 401 }); }
  const paymentMethod = input.paymentMethod;
  if (!hasPostgres()) {
    try { return Response.json({ ok: true, sale: createMockSale({ productId: input.productId, quantity: input.quantity, paymentMethod, userId: (await verifyToken(token)).id }), mode: "mock" }, { status: 201 }); }
    catch (error) { return Response.json({ error: error instanceof Error ? error.message : "No se pudo registrar la venta" }, { status: 409 }); }
  }

  const db = getDb();
  const sale = await db.transaction(async (tx) => {
    const [product] = await tx.select({ id: products.id, stock: products.stock, priceCents: products.priceCents }).from(products).where(eq(products.id, input.productId)).limit(1);
    if (!product) throw new ApiError(404, "Producto no encontrado");
    if (product.stock < input.quantity) throw new ApiError(409, "Stock insuficiente");
    const [updated] = await tx.update(products).set({ stock: sql`${products.stock} - ${input.quantity}`, updatedAt: new Date() }).where(eq(products.id, input.productId)).returning({ id: products.id });
    if (!updated) throw new ApiError(409, "No se pudo actualizar el inventario");
    const totalCents = product.priceCents * input.quantity;
    const userId = (await verifyToken(token)).id;
    const [created] = await tx.insert(sales).values({ userId, paymentMethod, subtotalCents: totalCents, totalCents }).returning();
    await tx.insert(saleItems).values({ saleId: created.id, productId: input.productId, quantity: input.quantity, unitPriceCents: product.priceCents, totalCents });
    await tx.insert(inventoryMovements).values({ productId: input.productId, movementType: "ISSUE", paymentMethod, quantity: input.quantity, unitPriceCents: product.priceCents, totalCents, userId });
    return created;
  });
  return Response.json({ ok: true, sale, mode: "postgresql" }, { status: 201 });
});

export function GET() { return methodNotAllowed(["POST"]); }
