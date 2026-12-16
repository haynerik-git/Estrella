// URL del backend Express. Debe estar definida al hacer `next build` Y al arrancar:
// las reescrituras (rewrites) se calculan durante el build.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:4000').replace(
  /\/$/,
  ''
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async rewrites() {
    // El navegador sigue llamando a "/api/..." (mismo origen, las cookies de sesión
    // funcionan igual que antes); Next reenvía esas peticiones al backend.
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },
};

export default nextConfig;
