import { jwtVerify } from 'jose';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === '/api/auth/login') return NextResponse.next();

  const header = request.headers.get('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const secret = process.env.JM_SECURITY;
  if (!token || !secret)
    return NextResponse.json({ error: 'Autenticación requerida' }, { status: 401 });
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    const adminWritePaths = ['/api/users', '/api/categories', '/api/suppliers', '/api/products'];
    const isAdminWrite =
      request.method !== 'GET' &&
      adminWritePaths.some(
        (path) =>
          request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`),
      );

    if (isAdminWrite && payload.isAdmin !== true) {
      return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });
    }
    return NextResponse.next();
  } catch {
    return NextResponse.json({ error: 'Sesión inválida o expirada' }, { status: 401 });
  }
}

export const config = { matcher: ['/api/:path*'] };
