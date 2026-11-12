import type { Metadata } from "next";
import { Montserrat, Geist_Mono } from "next/font/google";
import "./globals.css";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { PushNotificationManager } from "@/components/pwa/push-notification-manager";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const APP_TITLE = "Sklon";
const APP_DESCRIPTION =
  "Sklon — сервис для бронирования занятий с инструкторами зимних видов спорта.";

export const metadata: Metadata = {
  title: {
    default: APP_TITLE,
    template: `%s · ${APP_TITLE}`,
  },
  description: APP_DESCRIPTION,
  manifest: "/manifest.webmanifest",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3721DD" },
    { media: "(prefers-color-scheme: dark)", color: "#0F172A" },
  ],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/icons/icon.svg" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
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
