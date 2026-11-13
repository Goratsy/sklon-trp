import type { Metadata } from "next";

import { Geist_Mono, Montserrat } from "next/font/google";

import "./globals.css";
import { ReactNode } from "react";

import { InstallPrompt } from "@/shared/pwa/install-prompt";
import { PushNotificationManager } from "@/shared/pwa/push-notification-manager";

const montserrat = Montserrat({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-montserrat",
});

const geistMono = Geist_Mono({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const APP_TITLE = "Sklon";
const APP_DESCRIPTION =
  "Sklon — сервис для бронирования занятий с инструкторами зимних видов спорта.";

export const metadata: Metadata = {
  description: APP_DESCRIPTION,
  icons: {
    apple: [{ url: "/icons/icon.svg" }],
    icon: [
      { url: "/favicon.ico" },
      { type: "image/svg+xml", url: "/icons/icon.svg" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
  },
  manifest: "/manifest.webmanifest",
  themeColor: [
    { color: "#3721DD", media: "(prefers-color-scheme: light)" },
    { color: "#0F172A", media: "(prefers-color-scheme: dark)" },
  ],
  title: {
    default: APP_TITLE,
    template: `%s · ${APP_TITLE}`,
  },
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
    <html lang="ru">
      <body
        className={`${montserrat.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <PushNotificationManager />
        <InstallPrompt />
      </body>
    </html>
  );
}
