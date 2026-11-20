import type { Metadata, Viewport } from 'next';

import './globals.css';
import { ReactNode } from 'react';

import { InstallPrompt } from '@/shared/pwa/install-prompt';
import { PushNotificationManager } from '@/shared/pwa/push-notification-manager';
import { AppStorageProvider } from '@/shared/store/app';
import { AuthProvider } from '@/shared/store/auth';

const APP_TITLE = 'Sklon';
const APP_DESCRIPTION =
  'Sklon — сервис для бронирования занятий с инструкторами зимних видов спорта.';

export const metadata: Metadata = {
  description: APP_DESCRIPTION,
  icons: {
    apple: [{ url: '/icons/icon.svg' }],
    icon: [{ url: '/favicon.ico' }, { type: 'image/svg+xml', url: '/icons/icon.svg' }],
    shortcut: [{ url: '/favicon.ico' }],
  },
  manifest: '/manifest.webmanifest',
  title: {
    default: APP_TITLE,
    template: `%s · ${APP_TITLE}`,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { color: '#3721DD', media: '(prefers-color-scheme: light)' },
    { color: '#0F172A', media: '(prefers-color-scheme: dark)' },
  ],
};

/**
 * Корневой layout приложения
 * @param props - Свойства компонента
 * @param props.children - Дочерние компоненты
 * @returns JSX элемент с корневым layout
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html className="no-scrollbar" lang="ru">
      <body className="antialiased no-scrollbar">
        <AuthProvider>
          <AppStorageProvider>
            {children}
            <PushNotificationManager />
            <InstallPrompt />
          </AppStorageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
