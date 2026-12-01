import { NextResponse } from "next/server";

export class ApiError extends Error {
  constructor(public readonly status: number, message: string, public readonly code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
  }
}

export function handleErrors(error: unknown) {
  const requestId = crypto.randomUUID();
  const isProduction = process.env.NODE_ENV === "production";

  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message, code: error.code, requestId }, { status: error.status });
  }

  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
    return NextResponse.json({ error: "El registro ya existe", code: "DUPLICATE_RECORD", requestId }, { status: 409 });
  }

  console.error(`[${requestId}] API error`, error);
  return NextResponse.json({ error: isProduction ? "Error interno del servidor" : "Error interno del servidor", code: "INTERNAL_ERROR", requestId }, { status: 500 });
}

type RouteHandler = (request: Request, context?: unknown) => Response | Promise<Response>;

export function withErrorHandling(handler: RouteHandler): RouteHandler {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return handleErrors(error);
    }
  };
}

export function methodNotAllowed(methods: string[]) {
  return NextResponse.json({ error: "Método no permitido" }, { status: 405, headers: { Allow: methods.join(", ") } });
}

