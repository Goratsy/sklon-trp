'use server';

import webpush from "web-push";

if (
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
  process.env.VAPID_PRIVATE_KEY
) {
  webpush.setVapidDetails(
    "mailto:notifications@sklon.app",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

let inMemorySubscription: PushSubscription | null = null;

export async function subscribeUser(subscription: PushSubscription) {
  inMemorySubscription = subscription;
  return { success: true };
}

export async function unsubscribeUser() {
  inMemorySubscription = null;
  return { success: true };
}

export async function sendNotification(message: string) {
  if (!inMemorySubscription) {
    return { success: false, error: "Нет активной подписки" };
  }

  if (
    !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
    !process.env.VAPID_PRIVATE_KEY
  ) {
    return {
      success: false,
      error: "VAPID ключи не заданы",
    };
  }

  try {
    await webpush.sendNotification(
      inMemorySubscription,
      JSON.stringify({
        title: "Sklon",
        body: message,
        icon: "/icons/icon.svg",
      })
    );

    return { success: true };
  } catch (error) {
    console.error("[PWA] push failed", error);
    return {
      success: false,
      error: "Не удалось отправить уведомление",
    };
  }
}


