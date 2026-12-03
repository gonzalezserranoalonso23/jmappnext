import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

function getSecret() {
  const value = process.env.JM_SECURITY;
  if (!value) throw new Error('JM_SECURITY is not configured');
  return new TextEncoder().encode(value);
}
export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}
export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
export type AuthClaims = { id: string; fullName: string; username: string; isAdmin: boolean };
export async function signToken(user: AuthClaims) {
  return new SignJWT(user)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecret());
}

export function getBearerTokenFromHeader(value: string | null | undefined) {
  if (!value?.startsWith('Bearer ')) return null;
  return value.slice(7).trim() || null;
}

export function getBearerToken(request: Request) {
  return getBearerTokenFromHeader(request.headers.get('authorization'));
}
export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, getSecret());
  return payload as AuthClaims & { iat?: number; exp?: number };
}

export async function verifyAdminRequest(request: Request) {
  const token = getBearerToken(request);
  if (!token) return false;

  try {
    return (await verifyToken(token)).isAdmin;
  } catch {
    return false;
  }
}
