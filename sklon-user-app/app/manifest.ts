import type { MetadataRoute } from 'next';

const APP_NAME = 'Sklon';
const APP_DESCRIPTION =
  'Sklon — сервис для бронирования занятий с инструкторами зимних видов спорта.';

/**
 * Генерирует манифест для PWA приложения
 * @returns Манифест с настройками приложения
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: '#0F172A',
    description: APP_DESCRIPTION,
    display: 'standalone',
    icons: [
      {
        sizes: '512x512',
        src: '/icons/icon.svg',
        type: 'image/svg+xml',
      },
      {
        purpose: 'maskable',
        sizes: '512x512',
        src: '/icons/maskable-icon.svg',
        type: 'image/svg+xml',
      },
    ],
    name: APP_NAME,
    orientation: 'portrait-primary',
    short_name: APP_NAME,
    shortcuts: [
      {
        name: 'Мои занятия',
        short_name: 'Занятия',
        url: '/dashboard',
      },
      {
        name: 'Чаты с инструкторами',
        short_name: 'Чаты',
        url: '/chats',
      },
    ],
    start_url: '/',
    theme_color: '#3721DD',
  };
}
