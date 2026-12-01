import { getBearerToken, verifyToken } from "@/lib/auth";
import { getDb, hasPostgres } from "@/db";
import { inventoryMovements, products, purchaseItems, purchases } from "@/db/schema";
import { ApiError, methodNotAllowed, withErrorHandling } from "@/lib/handle-errors";
import { createMockPurchase, mockPurchases } from "@/lib/mock-data";
import { parseBody, purchaseSchema } from "@/lib/validation";
import { eq, sql } from "drizzle-orm";

export const GET = withErrorHandling(async (request: Request) => {
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: "Autenticación requerida" }, { status: 401 });
  try { await verifyToken(token); } catch { return Response.json({ error: "Sesión inválida" }, { status: 401 }); }
  if (!hasPostgres()) return Response.json({ purchases: mockPurchases, mode: "mock" });
  const records = await getDb().select().from(purchases);
  return Response.json({ purchases: records, mode: "postgresql" });
});

export const POST = withErrorHandling(async (request: Request) => {
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: "Autenticación requerida" }, { status: 401 });
  let user;
  try { user = await verifyToken(token); } catch { return Response.json({ error: "Sesión inválida" }, { status: 401 }); }
  const body = await request.json();
  const input = parseBody(purchaseSchema, body);
  if (!input) return Response.json({ error: "Producto, cantidad, costo y método de pago son inválidos" }, { status: 400 });
  if (!hasPostgres()) return Response.json({ ok: true, purchase: createMockPurchase({ productId: input.productId, quantity: input.quantity, unitCostCents: input.unitCostCents, paymentMethod: input.paymentMethod, supplierId: input.supplierId, userId: user.id }), mode: "mock" }, { status: 201 });
  const db = getDb();
  const purchase = await db.transaction(async (tx) => {
    const [product] = await tx.select({ id: products.id }).from(products).where(eq(products.id, input.productId)).limit(1);
    if (!product) throw new ApiError(404, "Producto no encontrado");
    const totalCents = input.quantity * input.unitCostCents;
    const [created] = await tx.insert(purchases).values({ supplierId: input.supplierId || null, userId: user.id, paymentMethod: input.paymentMethod, subtotalCents: totalCents, totalCents }).returning();
    await tx.insert(purchaseItems).values({ purchaseId: created.id, productId: input.productId, quantity: input.quantity, unitCostCents: input.unitCostCents, totalCents });
    await tx.update(products).set({ stock: sql`${products.stock} + ${input.quantity}`, updatedAt: new Date() }).where(eq(products.id, input.productId));
    await tx.insert(inventoryMovements).values({ productId: input.productId, movementType: "ENTRY", paymentMethod: input.paymentMethod, quantity: input.quantity, unitPriceCents: input.unitCostCents, totalCents, userId: user.id });
    return created;
  });
  return Response.json({ ok: true, purchase, mode: "postgresql" }, { status: 201 });
});

export function PUT() { return methodNotAllowed(["GET", "POST"]); }
