import { useEffect, useState, useTransition } from "react";

import {
  sendNotification,
  subscribeUser,
  unsubscribeUser,
} from "@/app/actions";

import type { NotificationPermission } from "../types";

import { urlBase64ToUint8Array } from "../utils";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

const applicationServerKey = VAPID_PUBLIC_KEY
  ? urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
  : undefined;

interface UsePushNotificationsReturn {
  isSupported: boolean;
  isSubscribed: boolean;
  permission: NotificationPermission;
  isPending: boolean;
  requestPermission: () => Promise<void>;
  subscribe: () => Promise<void>;
  unsubscribe: () => Promise<void>;
  sendTestNotification: () => void;
}

/**
 * Хук для управления push-уведомлениями
 * @returns Объект с состоянием и обработчиками уведомлений
 */
export function usePushNotifications(): UsePushNotificationsReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (
      globalThis.window === undefined ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in globalThis) ||
      !applicationServerKey
    ) {
      return;
    }

    void (async () => {
      /**
       * Регистрирует service worker и проверяет существующую подписку
       */
      const registerServiceWorker = async (): Promise<void> => {
        try {
          const registration = await navigator.serviceWorker.register(
            "/sw.js",
            {
              scope: "/",
            }
          );

          const existingSubscription =
            await registration.pushManager.getSubscription();

          setIsSubscribed(Boolean(existingSubscription));
          setIsSupported(true);
          setPermission(Notification.permission as NotificationPermission);
        } catch (error: unknown) {
          const errorMessage =
            error instanceof Error ? error.message : "Неизвестная ошибка";
          console.error(
            "[PWA] Failed to register service worker",
            errorMessage
          );
        }
      };

      await registerServiceWorker();
    })();
  }, []);

  /**
   * Запрашивает разрешение на отправку уведомлений
   */
  const requestPermission = async (): Promise<void> => {
    if (!isSupported) return;

    const result = await Notification.requestPermission();
    setPermission(result as NotificationPermission);

    if (result === "granted") {
      await subscribe();
    }
  };

  /**
   * Подписывает пользователя на push-уведомления
   */
  const subscribe = async (): Promise<void> => {
    if (!isSupported || !applicationServerKey) return;

    try {
      const registration = await navigator.serviceWorker.ready;

      const existing = await registration.pushManager.getSubscription();
      if (existing) {
        setIsSubscribed(true);
        return;
      }

      const subscription = await registration.pushManager.subscribe({
        applicationServerKey,
        userVisibleOnly: true,
      });

      startTransition(async () => {
        await subscribeUser(subscription);
        setIsSubscribed(true);
      });
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Неизвестная ошибка";
      console.error("[PWA] Unable to subscribe user", errorMessage);
    }
  };

  /**
   * Отписывает пользователя от push-уведомлений
   */
  const unsubscribe = async (): Promise<void> => {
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
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Неизвестная ошибка";
      console.error("[PWA] Unable to unsubscribe user", errorMessage);
    }
  };

  /**
   * Отправляет тестовое push-уведомление
   */
  const sendTestNotification = (): void => {
    startTransition(async () => {
      await sendNotification("Это тестовое пуш-уведомление от Sklon");
    });
  };

  return {
    isPending,
    isSubscribed,
    isSupported,
    permission,
    requestPermission,
    sendTestNotification,
    subscribe,
    unsubscribe,
  };
}
