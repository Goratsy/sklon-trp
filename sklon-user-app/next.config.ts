import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
        source: '/(.*)',
      },
      {
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self'",
          },
        ],
        source: '/sw.js',
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        hostname: 'cataas.com',
        protocol: 'https',
      },
      {
        hostname: 'api.test.sklon.app',
        protocol: 'https',
      },
    ],
    // Разрешаем неоптимизированные изображения для локальных API роутов
    unoptimized: false,
  },

  pageExtensions: ['page.tsx', 'page.ts', 'tsx', 'ts'],
};

export default nextConfig;
