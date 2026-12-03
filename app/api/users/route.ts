import { getBearerToken, hashPassword, verifyToken } from '@/lib/auth';
import { getDb, hasPostgres } from '@/db';
import { userSchedules, users } from '@/db/schema';
import { desc, eq, or, sql } from 'drizzle-orm';
import { toPublicUser } from '@/features/users/mappers';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { parseBody, userSchema } from '@/lib/validation';
import { getPagination } from '@/lib/pagination';

async function requireAdmin(request: Request) {
  const token = getBearerToken(request);
  if (!token) return false;
  try {
    return (await verifyToken(token)).isAdmin === true;
  } catch {
    return false;
  }
}

export const GET = withErrorHandling(async (request: Request) => {
  if (!(await requireAdmin(request)))
    return Response.json({ error: 'Se requiere una sesión de administrador' }, { status: 401 });
  const pagination = getPagination(request, 10);
  const query = new URL(request.url).searchParams.get('query')?.trim() || '';
  const normalizedQuery = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (!hasPostgres())
    return Response.json({ users: [], page: pagination.page, limit: pagination.limit, hasMore: false, mode: 'demo' });
  const records = await getDb()
    .select()
    .from(users)
    .where(
      query
        ? or(
            sql`translate(lower(${users.fullName}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`,
            sql`translate(lower(${users.username}), 'áéíóúüñ', 'aeiouun') ILIKE ${`%${normalizedQuery}%`}`,
          )
        : undefined,
    )
    .orderBy(desc(users.createdAt))
    .limit(pagination.limit)
    .offset(pagination.offset);
  return Response.json({
    users: records.map(toPublicUser),
    page: pagination.page,
    limit: pagination.limit,
    hasMore: records.length === pagination.limit,
    mode: 'postgresql',
  });
});

export const POST = withErrorHandling(async (request: Request) => {
  if (!(await requireAdmin(request)))
    return Response.json({ error: 'Se requiere una sesión de administrador' }, { status: 401 });
  const body = await request.json();
  const input = parseBody(userSchema, body);
  if (!input)
    return Response.json({ error: 'Los datos del usuario son inválidos' }, { status: 400 });
  const { fullName } = input;
  const username = input.username.toLowerCase();
  const { password } = input;
  const { isScheduled } = input;
  const schedules = input.schedules.filter((schedule) => schedule.entryTime < schedule.exitTime);
  if (fullName.length < 2 || username.length < 3 || password.length < 8)
    return Response.json(
      { error: 'Nombre, usuario y contraseña válida son obligatorios' },
      { status: 400 },
    );
  if (!hasPostgres())
    return Response.json({ error: 'PostgreSQL no está configurado' }, { status: 503 });
  const db = getDb();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  if (existing[0]) return Response.json({ error: 'El usuario ya existe' }, { status: 409 });
  const user = await db.transaction(async (tx) => {
    const [createdUser] = await tx
      .insert(users)
      .values({
        fullName,
        username,
        passwordHash: await hashPassword(password),
        isAdmin: Boolean(body.isAdmin),
        isScheduled,
      })
      .returning();
    if (isScheduled && schedules.length) {
      await tx.insert(userSchedules).values(
        schedules.map((schedule) => ({
          userId: createdUser.id,
          dayOfWeek: schedule.dayOfWeek,
          entryTime: schedule.entryTime,
          exitTime: schedule.exitTime,
        })),
      );
    }
    return createdUser;
  });
  return Response.json({ user: toPublicUser(user) }, { status: 201 });
});

export function PUT() {
  return methodNotAllowed(['GET', 'POST']);
}
