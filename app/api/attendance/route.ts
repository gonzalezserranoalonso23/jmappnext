import { getBearerToken, verifyToken } from "@/lib/auth";
import { getDb, hasPostgres } from "@/db";
import { attendance } from "@/db/schema";
import { methodNotAllowed, withErrorHandling } from "@/lib/handle-errors";
import { createMockAttendance, mockAttendance } from "@/lib/mock-data";
import { attendanceSchema, parseBody } from "@/lib/validation";
import { desc } from "drizzle-orm";

export const GET = withErrorHandling(async (request: Request) => {
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: "Autenticación requerida" }, { status: 401 });
  try { await verifyToken(token); } catch { return Response.json({ error: "Sesión inválida" }, { status: 401 }); }
  if (!hasPostgres()) return Response.json({ attendance: mockAttendance, mode: "mock" });
  const records = await getDb().select().from(attendance).orderBy(desc(attendance.createdAt));
  return Response.json({ attendance: records, mode: "postgresql" });
});

export const POST = withErrorHandling(async (request: Request) => {
  const token = getBearerToken(request);
  if (!token) return Response.json({ error: "Autenticación requerida" }, { status: 401 });
  let user;
  try { user = await verifyToken(token); } catch { return Response.json({ error: "Sesión inválida" }, { status: 401 }); }
  const body = await request.json();
  const input = parseBody(attendanceSchema, body);
  if (!input) return Response.json({ error: "Los datos de asistencia son inválidos" }, { status: 400 });
  if (!hasPostgres()) return Response.json({ ok: true, attendance: createMockAttendance({ userId: input.userId || user.id, attendanceDate: input.attendanceDate, checkIn: input.checkIn, checkOut: input.checkOut, status: input.status }), mode: "mock" }, { status: 201 });
  const [record] = await getDb().insert(attendance).values({ userId: user.id, attendanceDate: input.attendanceDate, checkIn: input.checkIn, checkOut: input.checkOut, status: input.status }).returning();
  return Response.json({ ok: true, attendance: record, mode: "postgresql" }, { status: 201 });
});

export function PUT() { return methodNotAllowed(["GET", "POST"]); }
