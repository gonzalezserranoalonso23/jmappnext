import { comparePassword, signToken } from '@/lib/auth';
import { getDb, hasPostgres } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';

export const POST = withErrorHandling(async (request: Request) => {
  const { username, password } = await request.json();
  if (!username || !password)
    return Response.json({ error: 'Usuario y contraseña son obligatorios' }, { status: 400 });
  if (!hasPostgres() && username === 'demo' && password === 'demo1234') {
    const user = { id: 'demo', fullName: 'Mariana López', username, isAdmin: true };
    return Response.json({ user, token: await signToken(user) });
  }
  if (!hasPostgres())
    return Response.json({ error: 'Usa demo / demo1234 en modo demo' }, { status: 401 });
  const [user] = await getDb().select().from(users).where(eq(users.username, username)).limit(1);
  if (!user || !(await comparePassword(password, user.passwordHash)))
    return Response.json({ error: 'Credenciales inválidas' }, { status: 401 });
  const sessionUser = {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    isAdmin: Boolean(user.isAdmin),
  };
  return Response.json({ user: sessionUser, token: await signToken(sessionUser) });
});
export function GET() {
  return methodNotAllowed(['POST']);
}
