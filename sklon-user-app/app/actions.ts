'use server';

import type { PushSubscription as WebPushSubscription } from 'web-push';

import webpush from 'web-push';

if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:notifications@sklon.app',
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
  );
}

let inMemorySubscription: WebPushSubscription | undefined = undefined;

interface ActionResult {
  success: boolean;
  error?: string;
}

/**
 * Подписывает пользователя на push-уведомления
 * @param subscription - Объект подписки на push-уведомления
 * @returns Результат операции подписки
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCodePoint(bytes[i]!);
  }
  return btoa(binary);
}

export async function subscribeUser(subscription: PushSubscription): Promise<ActionResult> {
  if (!subscription.endpoint) {
    return { error: 'Неверный формат подписки', success: false };
  }

  const authKey = subscription.getKey ? subscription.getKey('auth') : null;
  const p256dhKey = subscription.getKey ? subscription.getKey('p256dh') : null;

  if (!authKey || !p256dhKey) {
    return { error: 'Неверный формат подписки', success: false };
  }

  inMemorySubscription = {
    endpoint: subscription.endpoint,
    keys: {
      auth: arrayBufferToBase64(authKey),
      p256dh: arrayBufferToBase64(p256dhKey),
    },
  };
  return { success: true };
}

/**
 * Отписывает пользователя от push-уведомлений
 * @returns Результат операции отписки
 */
export async function unsubscribeUser(): Promise<ActionResult> {
  inMemorySubscription = undefined;
  return { success: true };
}

/**
 * Отправляет push-уведомление пользователю
 * @param message - Текст сообщения для уведомления
 * @returns Результат операции отправки уведомления
 */
export async function sendNotification(message: string): Promise<ActionResult> {
  if (!inMemorySubscription) {
    return { error: 'Нет активной подписки', success: false };
  }

  if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
    return {
      error: 'VAPID ключи не заданы',
      success: false,
    };
  }

  try {
    await webpush.sendNotification(
      inMemorySubscription,
      JSON.stringify({
        body: message,
        icon: '/icons/icon.svg',
        title: 'Sklon',
      }),
    );

    return { success: true };
  } catch (error: unknown) {
    console.error('[PWA] push failed', error);
    return {
      error: 'Не удалось отправить уведомление',
      success: false,
    };
  }
}
