import { eq, sql } from "drizzle-orm";
import { getDb, hasPostgres } from "@/db";
import { products, sales } from "@/db/schema";
import { getBearerToken, verifyToken } from "@/lib/auth";
import { ApiError, methodNotAllowed, withErrorHandling } from "@/lib/handle-errors";

export const POST = withErrorHandling(async (request: Request) => {
  const body = await request.json();
  if (!body.productId || !Number.isInteger(body.quantity) || body.quantity < 1) return Response.json({ error: "Producto y cantidad válida son obligatorios" }, { status: 400 });
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: "Autenticación requerida" }, { status: 401 });
  try { await verifyToken(token); } catch { return Response.json({ error: "Sesión inválida" }, { status: 401 }); }
  if (!hasPostgres()) return Response.json({ ok: true, sale: { productId: body.productId, quantity: body.quantity, channel: body.channel || "Tienda" }, mode: "demo" }, { status: 201 });

  const db = getDb();
  const sale = await db.transaction(async (tx) => {
    const [product] = await tx.select({ id: products.id, stock: products.stock }).from(products).where(eq(products.id, body.productId)).limit(1);
    if (!product) throw new ApiError(404, "Producto no encontrado");
    if (product.stock < body.quantity) throw new ApiError(409, "Stock insuficiente");
    const [updated] = await tx.update(products).set({ stock: sql`${products.stock} - ${body.quantity}`, updatedAt: new Date() }).where(eq(products.id, body.productId)).returning({ id: products.id });
    if (!updated) throw new ApiError(409, "No se pudo actualizar el inventario");
    const [created] = await tx.insert(sales).values({ productId: body.productId, quantity: body.quantity, channel: body.channel || "Tienda" }).returning();
    return created;
  });
  return Response.json({ ok: true, sale, mode: "postgresql" }, { status: 201 });
});

export function GET() { return methodNotAllowed(["POST"]); }
