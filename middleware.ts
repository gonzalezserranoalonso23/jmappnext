import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

function unauthorized(message: string, status: 401 | 403) {
  return NextResponse.json({ error: message }, { status });
}

export async function middleware(request: NextRequest) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const secretValue = process.env.JM_SECURITY;
  if (!token || !secretValue) return unauthorized("Autenticación requerida", 401);

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secretValue));
    if (request.nextUrl.pathname.startsWith("/api/users") && payload.isAdmin !== true) return unauthorized("Permisos insuficientes", 403);
    return NextResponse.next();
  } catch {
    return unauthorized("Sesión inválida o expirada", 401);
  }
}

export const config = {
  matcher: ["/api/users/:path*"],
};

