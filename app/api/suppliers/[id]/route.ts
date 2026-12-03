import { eq } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { suppliers } from '@/db/schema';
import { verifyAdminRequest } from '@/lib/auth';
import { ApiError, methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { parseBody, supplierSchema } from '@/lib/validation';

type RouteContext = { params: Promise<{ id: string }> };

async function getId(context?: RouteContext): Promise<string> {
  if (!context) throw new ApiError(400, 'Faltan los parámetros de la ruta');
  return (await context.params).id;
}

export const PUT: (request: Request, context: RouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: RouteContext) => {
    if (!(await verifyAdminRequest(request)))
      return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
    const input = parseBody(supplierSchema, await request.json());
    if (!input)
      return Response.json({ error: 'Los datos del proveedor son inválidos' }, { status: 400 });
    if (!hasPostgres())
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    const [supplier] = await getDb()
      .update(suppliers)
      .set(input)
      .where(eq(suppliers.id, await getId(context)))
      .returning();
    if (!supplier) return Response.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    return Response.json({ supplier });
  });

export const DELETE: (request: Request, context: RouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: RouteContext) => {
    if (!(await verifyAdminRequest(request)))
      return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
    if (!hasPostgres())
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    const [deleted] = await getDb()
      .delete(suppliers)
      .where(eq(suppliers.id, await getId(context)))
      .returning({ id: suppliers.id });
    if (!deleted) return Response.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    return new Response(null, { status: 204 });
  });

export function GET() {
  return methodNotAllowed(['PUT', 'DELETE']);
}

export function POST() {
  return methodNotAllowed(['PUT', 'DELETE']);
}
