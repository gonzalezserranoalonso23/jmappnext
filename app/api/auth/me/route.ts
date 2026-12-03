import { and, asc, eq } from 'drizzle-orm';
import { getDb, hasPostgres } from '@/db';
import { users, userSchedules } from '@/db/schema';
import { getBearerToken, verifyToken } from '@/lib/auth';
import { withErrorHandling } from '@/lib/handle-errors';

export const GET = withErrorHandling(async (request: Request) => {
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: 'Autenticación requerida' }, { status: 401 });
  let claims;
  try {
    claims = await verifyToken(token);
  } catch {
    return Response.json({ error: 'Sesión inválida' }, { status: 401 });
  }
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!hasPostgres())
    return Response.json(
      {
        user: { fullName: claims.fullName, username: claims.username, isAdmin: claims.isAdmin },
        schedules: [],
      },
      { headers },
    );
  const db = getDb();
  const [user] = await db
    .select({
      fullName: users.fullName,
      username: users.username,
      isAdmin: users.isAdmin,
      isScheduled: users.isScheduled,
    })
    .from(users)
    .where(eq(users.id, claims.id))
    .limit(1);
  if (!user) return Response.json({ error: 'Usuario no encontrado' }, { status: 401 });
  const schedules = user.isScheduled
    ? await db
        .select({
          id: userSchedules.id,
          dayOfWeek: userSchedules.dayOfWeek,
          entryTime: userSchedules.entryTime,
          exitTime: userSchedules.exitTime,
        })
        .from(userSchedules)
        .where(and(eq(userSchedules.userId, claims.id), eq(userSchedules.isActive, true)))
        .orderBy(asc(userSchedules.dayOfWeek), asc(userSchedules.entryTime))
    : [];
  return Response.json({ user, schedules }, { headers });
});
