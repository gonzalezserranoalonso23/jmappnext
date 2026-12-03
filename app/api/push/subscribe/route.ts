import { getBearerToken, verifyToken } from '@/lib/auth';
import { getDb, hasPostgres } from '@/db';
import { pushSubscriptions } from '@/db/schema';
import { parseBody, pushSubscriptionSchema } from '@/lib/validation';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';
import { eq } from 'drizzle-orm';

async function getUserId(request: Request) {
  const token = getBearerToken(request);
  if (!token) return null;
  try {
    return (await verifyToken(token)).id;
  } catch {
    return null;
  }
}

export const POST = withErrorHandling(async (request: Request) => {
  const userId = await getUserId(request);
  if (!userId) return Response.json({ error: 'La sesión no es válida' }, { status: 401 });
  const input = parseBody(pushSubscriptionSchema, await request.json());
  if (!input) return Response.json({ error: 'La suscripción push es inválida' }, { status: 400 });
  if (!hasPostgres()) return Response.json({ subscription: input, mode: 'demo' }, { status: 201 });
  const db = getDb();
  const [subscription] = await db
    .insert(pushSubscriptions)
    .values({
      userId,
      endpoint: input.endpoint,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
      userAgent: request.headers.get('user-agent'),
    })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: {
        userId,
        p256dh: input.keys.p256dh,
        auth: input.keys.auth,
        userAgent: request.headers.get('user-agent'),
        updatedAt: new Date(),
      },
    })
    .returning({ id: pushSubscriptions.id });
  return Response.json({ subscription }, { status: 201 });
});

export const DELETE = withErrorHandling(async (request: Request) => {
  const userId = await getUserId(request);
  if (!userId) return Response.json({ error: 'La sesión no es válida' }, { status: 401 });
  const body = parseBody(pushSubscriptionSchema, await request.json());
  if (!body) return Response.json({ error: 'La suscripción push es inválida' }, { status: 400 });
  if (hasPostgres())
    await getDb().delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, body.endpoint));
  return new Response(null, { status: 204 });
});

export function PUT() {
  return methodNotAllowed(['POST', 'DELETE']);
}
