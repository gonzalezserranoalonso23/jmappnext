import { NextResponse } from 'next/server';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code = 'API_ERROR',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getDatabaseErrorCode(error: unknown) {
  if (typeof error !== 'object' || error === null || !('code' in error)) return null;
  return typeof error.code === 'string' ? error.code : null;
}

export function handleErrors(error: unknown) {
  const requestId = crypto.randomUUID();

  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, code: error.code, requestId },
      { status: error.status },
    );
  }

  const databaseCode = getDatabaseErrorCode(error);
  if (databaseCode === '23505') {
    return NextResponse.json(
      { error: 'El registro ya existe', code: 'DUPLICATE_RECORD', requestId },
      { status: 409 },
    );
  }

  if (databaseCode === '23503') {
    return NextResponse.json(
      { error: 'El registro está relacionado con otros datos', code: 'RELATED_RECORD', requestId },
      { status: 409 },
    );
  }

  if (databaseCode === '22P02') {
    return NextResponse.json(
      { error: 'Los datos enviados no tienen un formato válido', code: 'INVALID_DATA', requestId },
      { status: 400 },
    );
  }

  console.error(`[${requestId}] API error`, error);
  return NextResponse.json(
    { error: 'Error interno del servidor', code: 'INTERNAL_ERROR', requestId },
    { status: 500 },
  );
}

type RouteHandler<TContext = unknown> = (
  request: Request,
  context?: TContext,
) => Response | Promise<Response>;

export function withErrorHandling<TContext = unknown>(
  handler: RouteHandler<TContext>,
): RouteHandler<TContext> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return handleErrors(error);
    }
  };
}

export function methodNotAllowed(methods: string[]) {
  return NextResponse.json(
    { error: 'Método no permitido' },
    { status: 405, headers: { Allow: methods.join(', ') } },
  );
}
