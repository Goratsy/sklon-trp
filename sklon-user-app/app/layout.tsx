import type { Metadata, Viewport } from 'next';

import './globals.css';
import Script from 'next/script';
import { ReactNode } from 'react';

import { ManualTestBanner } from '@/shared/analytics/manual-test-banner';
import { METRICA_COUNTER_ID, METRICA_TEST_ORIGIN } from '@/shared/analytics/metrica';
import { MetricaPageviews } from '@/shared/analytics/metrica-pageviews';
import { CookieConsentBanner } from '@/shared/pwa/cookie-consent-banner';
import { DisableZoom } from '@/shared/pwa/disable-zoom';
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
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { color: '#3721DD', media: '(prefers-color-scheme: light)' },
    { color: '#0F172A', media: '(prefers-color-scheme: dark)' },
  ],
  userScalable: false,
  viewportFit: 'cover',
  width: 'device-width',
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
        {METRICA_COUNTER_ID > 0 && (
          <Script id="yandex-metrika" strategy="beforeInteractive">
            {`if (location.origin === ${JSON.stringify(METRICA_TEST_ORIGIN)}) {
            (function(m,e,t,r,i,k,a){
              m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {
                if (document.scripts[j].src === r) { return; }
              }
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
            })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${METRICA_COUNTER_ID}', 'ym');

            ym(${METRICA_COUNTER_ID}, 'init', {
              defer: true,
              webvisor: false,
              clickmap: false,
              accurateTrackBounce: true,
              trackLinks: false
            });
            }
          `}
          </Script>
        )}
        <MetricaPageviews />
        <ManualTestBanner />

        <AuthProvider>
          <AppStorageProvider>
            {children}

            <PushNotificationManager />
            <InstallPrompt />
            <CookieConsentBanner />
            <DisableZoom />
          </AppStorageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
