import { getBearerToken, hashPassword, verifyToken } from "@/lib/auth";
import { getDb, hasPostgres } from "@/db";
import { users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { toPublicUser } from "@/models/Users.models";
import { methodNotAllowed, withErrorHandling } from "@/lib/handle-errors";

async function requireAdmin(request: Request) {
  const token = getBearerToken(request);
  if (!token) return null;
  try { const claims = await verifyToken(token); return claims.isAdmin ? claims : null; } catch { return null; }
}

export const GET = withErrorHandling(async (request: Request) => {
  if (!await requireAdmin(request)) return Response.json({ error: "Se requiere una sesión de administrador" }, { status: 401 });
  if (!hasPostgres()) return Response.json({ users: [], mode: "demo" });
  const records = await getDb().select().from(users).orderBy(desc(users.createdAt));
  return Response.json({ users: records.map(toPublicUser), mode: "postgresql" });
});

export const POST = withErrorHandling(async (request: Request) => {
  if (!await requireAdmin(request)) return Response.json({ error: "Se requiere una sesión de administrador" }, { status: 401 });
  const body = await request.json();
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (fullName.length < 2 || username.length < 3 || password.length < 8) return Response.json({ error: "Nombre, usuario y contraseña válida son obligatorios" }, { status: 400 });
  if (!hasPostgres()) return Response.json({ error: "PostgreSQL no está configurado" }, { status: 503 });
  const db = getDb();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
  if (existing[0]) return Response.json({ error: "El usuario ya existe" }, { status: 409 });
  const [user] = await db.insert(users).values({ fullName, username, passwordHash: await hashPassword(password), isAdmin: Boolean(body.isAdmin) }).returning();
  return Response.json({ user: toPublicUser(user) }, { status: 201 });
});

export function PUT() { return methodNotAllowed(["GET", "POST"]); }
