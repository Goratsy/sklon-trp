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

  pageExtensions: ['page.tsx', 'page.ts', 'tsx', 'ts'],

  turbopack: {
    rules: {
      '*.svg': {
        as: '*.js',
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              svgo: true,
              svgoConfig: {
                plugins: [
                  // Сохраняем важные атрибуты
                  {
                    name: 'preset-default',
                    params: {
                      overrides: {
                        cleanupIDs: false, // не удаляем ID для accessibility
                        removeTitle: false, // сохраняем title
                        removeViewBox: false,
                      },
                    },
                  },
                  // Удаляем только fill и stroke из всех элементов
                  {
                    name: 'removeAttrs',
                    params: {
                      attrs: '(fill|stroke)',
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    },
  },
};

export default nextConfig;
