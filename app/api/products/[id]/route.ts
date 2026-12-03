import { eq } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { products } from '@/db/schema';
import { verifyAdminRequest } from '@/lib/auth';
import { ApiError, methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { parseBody, productSchema } from '@/lib/validation';

type RouteContext = { params: Promise<{ id: string }> };

async function getId(context?: RouteContext): Promise<string> {
  if (!context) throw new ApiError(400, 'Faltan los parámetros de la ruta');
  return (await context.params).id;
}

export const PUT: (request: Request, context: RouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: RouteContext) => {
    if (!(await verifyAdminRequest(request)))
      return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
    const input = parseBody(productSchema, await request.json());
    if (!input)
      return Response.json({ error: 'Los datos del producto son inválidos' }, { status: 400 });
    if (!hasPostgres())
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    const [product] = await getDb()
      .update(products)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(products.id, await getId(context)))
      .returning();
    if (!product) return Response.json({ error: 'Producto no encontrado' }, { status: 404 });
    return Response.json({ product });
  });

export const DELETE: (request: Request, context: RouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: RouteContext) => {
    if (!(await verifyAdminRequest(request)))
      return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
    if (!hasPostgres())
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    const [deleted] = await getDb()
      .delete(products)
      .where(eq(products.id, await getId(context)))
      .returning({ id: products.id });
    if (!deleted) return Response.json({ error: 'Producto no encontrado' }, { status: 404 });
    return new Response(null, { status: 204 });
  });

export function GET() {
  return methodNotAllowed(['PUT', 'DELETE']);
}

export function POST() {
  return methodNotAllowed(['PUT', 'DELETE']);
}
