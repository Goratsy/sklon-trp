"use client";

import { useEffect, useState, useTransition } from "react";

import {
  sendNotification,
  subscribeUser,
  unsubscribeUser,
} from "@/app/actions";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

const applicationServerKey = VAPID_PUBLIC_KEY
  ? urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
  : null;

export function PushNotificationManager() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !applicationServerKey
    ) {
      return;
    }

    setIsSupported(true);

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

        const existingSubscription =
          await registration.pushManager.getSubscription();

        setIsSubscribed(Boolean(existingSubscription));
      } catch (error) {
        console.error("[PWA] Failed to register service worker", error);
      }
    };

    registerServiceWorker();
    setPermission(Notification.permission);
  }, []);

  const requestPermission = async () => {
    if (!isSupported) return;

    const result = await Notification.requestPermission();
    setPermission(result);

    if (result === "granted") {
      await subscribe();
    }
  };

  const subscribe = async () => {
    if (!isSupported || !applicationServerKey) return;

    try {
      const registration = await navigator.serviceWorker.ready;

      const existing = await registration.pushManager.getSubscription();
      if (existing) {
        setIsSubscribed(true);
        return;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });

      startTransition(async () => {
        await subscribeUser(subscription);
        setIsSubscribed(true);
      });
    } catch (error) {
      console.error("[PWA] Unable to subscribe user", error);
    }
  };

  const unsubscribe = async () => {
    if (!isSupported) return;
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await subscription.unsubscribe();
      }

      startTransition(async () => {
        await unsubscribeUser();
        setIsSubscribed(false);
      });
    } catch (error) {
      console.error("[PWA] Unable to unsubscribe user", error);
    }
  };

  const sendTestNotification = () => {
    startTransition(async () => {
      await sendNotification("Это тестовое пуш-уведомление от Sklon");
    });
  };

  if (!isSupported || !applicationServerKey) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-[100] w-full max-w-xs rounded-2xl bg-slate-900/90 p-4 text-sm text-white shadow-lg backdrop-blur sm:text-base">
      <p className="font-semibold">Пуш-уведомления</p>
      <p className="mt-1 text-white/80">
        Получайте обновления о занятиях и новых сообщениях.
      </p>

      {permission !== "granted" ? (
        <button
          className="mt-3 w-full rounded-full bg-[#3721DD] px-4 py-2 font-medium transition hover:bg-[#2a1aa8] disabled:opacity-60"
          onClick={requestPermission}
          disabled={isPending}
        >
          Включить уведомления
        </button>
      ) : (
        <div className="mt-3 space-y-2">
          <button
            className="w-full rounded-full bg-[#3721DD] px-4 py-2 font-medium transition hover:bg-[#2a1aa8] disabled:opacity-60"
            onClick={isSubscribed ? sendTestNotification : subscribe}
            disabled={isPending}
          >
            {isSubscribed ? "Отправить тест" : "Активировать подписку"}
          </button>
          {isSubscribed ? (
            <button
              className="w-full rounded-full border border-white/30 px-4 py-2 font-medium text-white/80 transition hover:bg-white/10 disabled:opacity-60"
              onClick={unsubscribe}
              disabled={isPending}
            >
              Отключить уведомления
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}


