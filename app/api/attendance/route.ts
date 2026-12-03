import { getBearerToken, verifyToken } from '@/lib/auth';
import { getDb, hasPostgres } from '@/db';
import { attendance } from '@/db/schema';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { createMockAttendance, mockAttendance } from '@/lib/mock-data';
import { attendanceSchema, parseBody } from '@/lib/validation';
import { and, desc, gte, lte } from 'drizzle-orm';

export const GET = withErrorHandling(async (request: Request) => {
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: 'Autenticación requerida' }, { status: 401 });
  try {
    await verifyToken(token);
  } catch {
    return Response.json({ error: 'Sesión inválida' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  if (!hasPostgres()) {
    const filteredAttendance = mockAttendance.filter((record) =>
      (!from || record.attendanceDate >= from) && (!to || record.attendanceDate <= to),
    );
    return Response.json({ attendance: filteredAttendance, mode: 'mock' });
  }

  const filters = [];
  if (from) filters.push(gte(attendance.attendanceDate, from));
  if (to) filters.push(lte(attendance.attendanceDate, to));
  const records = await getDb()
    .select()
    .from(attendance)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(attendance.createdAt));
  return Response.json({ attendance: records, mode: 'postgresql' });
});

export const POST = withErrorHandling(async (request: Request) => {
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: 'Autenticación requerida' }, { status: 401 });
  let user;
  try {
    user = await verifyToken(token);
  } catch {
    return Response.json({ error: 'Sesión inválida' }, { status: 401 });
  }
  const body = await request.json();
  const input = parseBody(attendanceSchema, body);
  if (!input)
    return Response.json({ error: 'Los datos de asistencia son inválidos' }, { status: 400 });
  if (!hasPostgres())
    return Response.json(
      {
        ok: true,
        attendance: createMockAttendance({
          userId: input.userId || user.id,
          attendanceDate: input.attendanceDate,
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          status: input.status,
        }),
        mode: 'mock',
      },
      { status: 201 },
    );
  const [record] = await getDb()
    .insert(attendance)
    .values({
      userId: user.id,
      attendanceDate: input.attendanceDate,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      status: input.status,
    })
    .returning();
  return Response.json({ ok: true, attendance: record, mode: 'postgresql' }, { status: 201 });
});

export function PUT() {
  return methodNotAllowed(['GET', 'POST']);
}
