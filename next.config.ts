import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const nextConfig: NextConfig = {
  typedRoutes: true,
  devIndicators: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/asistencia', destination: '/attendance', permanent: false },
      { source: '/entradas', destination: '/purchases', permanent: false },
      { source: '/inventario', destination: '/inventory', permanent: false },
      { source: '/proveedores', destination: '/suppliers', permanent: false },
      { source: '/reportes', destination: '/reports', permanent: false },
      { source: '/salidas', destination: '/stock-issues', permanent: false },
      { source: '/ventas', destination: '/sales', permanent: false },
      { source: '/ventas/nueva', destination: '/sales/new', permanent: false },
      { source: '/catalogos/productos', destination: '/catalogs/products', permanent: false },
      { source: '/catalogos/proveedores', destination: '/catalogs/suppliers', permanent: false },
      { source: '/catalogos/usuarios', destination: '/catalogs/users', permanent: false },
    ];
  },
};

export default function config(phase: string): NextConfig {
  return {
    ...nextConfig,
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  };
}
