import { and, asc, eq, sql } from 'drizzle-orm';
import { getBearerToken, hashPassword, verifyToken } from '@/lib/auth';
import { getDb, hasPostgres } from '@/db';
import { userSchedules, users } from '@/db/schema';
import { ApiError, methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { parseBody, userUpdateSchema } from '@/lib/validation';
import { toPublicUser } from '@/features/users/mappers';

type UserRouteContext = {
  params: Promise<{ id: string }>;
};

function getUserRouteParams(context: UserRouteContext | undefined) {
  if (!context) {
    throw new ApiError(400, 'Faltan los parámetros de la ruta');
  }

  return context.params;
}

async function requireAdmin(request: Request) {
  const token = getBearerToken(request);

  if (!token) {
    throw new ApiError(401, 'Se requiere una sesión de administrador');
  }

  try {
    if (!(await verifyToken(token)).isAdmin) {
      throw new ApiError(403, 'Se requiere una sesión de administrador');
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(401, 'Sesión inválida');
  }
}

export const GET: (request: Request, context: UserRouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: UserRouteContext) => {
    await requireAdmin(request);

    if (!hasPostgres()) {
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    }

    const { id } = await getUserRouteParams(context);
    const db = getDb();
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);

    if (!user) {
      return Response.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    const schedules = await db
      .select({
        dayOfWeek: userSchedules.dayOfWeek,
        entryTime: userSchedules.entryTime,
        exitTime: userSchedules.exitTime,
      })
      .from(userSchedules)
      .where(and(eq(userSchedules.userId, id), eq(userSchedules.isActive, true)))
      .orderBy(asc(userSchedules.dayOfWeek));

    return Response.json({ user: toPublicUser(user), schedules });
  });

export const PUT: (request: Request, context: UserRouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: UserRouteContext) => {
    await requireAdmin(request);

    const input = parseBody(userUpdateSchema, await request.json());

    if (!input) {
      return Response.json({ error: 'Los datos del usuario son inválidos' }, { status: 400 });
    }

    if (!hasPostgres()) {
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    }

    const { id } = await getUserRouteParams(context);
    const db = getDb();
    const username = input.username.toLowerCase();
    const duplicate = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.username, username), sql`id <> ${id}`))
      .limit(1);

    if (duplicate.length) {
      return Response.json({ error: 'El usuario ya existe' }, { status: 409 });
    }

    const schedules = input.schedules.filter((schedule) => schedule.entryTime < schedule.exitTime);

    const updated = await db.transaction(async (tx) => {
      const [user] = await tx
        .update(users)
        .set({
          fullName: input.fullName,
          username,
          ...(input.password ? { passwordHash: await hashPassword(input.password) } : {}),
          isAdmin: input.isAdmin,
          isScheduled: input.isScheduled,
          updatedAt: new Date(),
        })
        .where(eq(users.id, id))
        .returning();

      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }

      await tx.delete(userSchedules).where(eq(userSchedules.userId, id));

      if (input.isScheduled && schedules.length) {
        await tx.insert(userSchedules).values(
          schedules.map((schedule) => ({
            userId: id,
            dayOfWeek: schedule.dayOfWeek,
            entryTime: schedule.entryTime,
            exitTime: schedule.exitTime,
          })),
        );
      }

      return user;
    });

    return Response.json({ user: toPublicUser(updated) });
  });

export const DELETE: (request: Request, context: UserRouteContext) => Response | Promise<Response> =
  withErrorHandling(async (request: Request, context?: UserRouteContext) => {
    const token = getBearerToken(request);

    if (!token) {
      throw new ApiError(401, 'Se requiere una sesión de administrador');
    }

    let admin: Awaited<ReturnType<typeof verifyToken>>;

    try {
      admin = await verifyToken(token);
    } catch {
      throw new ApiError(401, 'Sesión inválida');
    }

    if (!admin.isAdmin) {
      throw new ApiError(403, 'Se requiere una sesión de administrador');
    }

    const { id } = await getUserRouteParams(context);

    if (admin.id === id) {
      throw new ApiError(409, 'No puedes eliminar tu propio usuario');
    }

    if (!hasPostgres()) {
      return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
    }

    const [deleted] = await getDb()
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });

    if (!deleted) {
      return Response.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  });

export function POST() {
  return methodNotAllowed(['GET', 'PUT', 'DELETE']);
}
