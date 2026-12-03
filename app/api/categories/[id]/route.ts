import { eq } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { categories } from '@/db/schema';
import { verifyAdminRequest } from '@/lib/auth';
import { ApiError, methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { parseBody, categorySchema } from '@/lib/validation';

type RouteContext = { params: Promise<{ id: string }> };

async function getId(context?: RouteContext): Promise<string> {
  if (!context) throw new ApiError(400, 'Faltan los parámetros de la ruta');
  return (await context.params).id;
}

export const PUT: (request: Request, context: RouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: RouteContext) => {
    if (!(await verifyAdminRequest(request)))
      return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
    const input = parseBody(categorySchema, await request.json());
    if (!input)
      return Response.json({ error: 'El nombre de la categoría es obligatorio' }, { status: 400 });
    if (!hasPostgres())
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    const [category] = await getDb()
      .update(categories)
      .set(input)
      .where(eq(categories.id, await getId(context)))
      .returning();
    if (!category) return Response.json({ error: 'Categoría no encontrada' }, { status: 404 });
    return Response.json({ category });
  });

export const DELETE: (request: Request, context: RouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: RouteContext) => {
    if (!(await verifyAdminRequest(request)))
      return Response.json({ error: 'Permisos insuficientes' }, { status: 403 });
    if (!hasPostgres())
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    const [deleted] = await getDb()
      .delete(categories)
      .where(eq(categories.id, await getId(context)))
      .returning({ id: categories.id });
    if (!deleted) return Response.json({ error: 'Categoría no encontrada' }, { status: 404 });
    return new Response(null, { status: 204 });
  });

export function GET() {
  return methodNotAllowed(['PUT', 'DELETE']);
}

export function POST() {
  return methodNotAllowed(['PUT', 'DELETE']);
}
