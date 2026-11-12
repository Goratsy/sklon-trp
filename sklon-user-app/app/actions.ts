"use server";

import webpush from "web-push";

if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    "mailto:notifications@sklon.app",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

let inMemorySubscription: PushSubscription | undefined = undefined;

export async function subscribeUser(subscription: PushSubscription) {
  inMemorySubscription = subscription;
  return { success: true };
}

export async function unsubscribeUser() {
  inMemorySubscription = undefined;
  return { success: true };
}

export async function sendNotification(message: string) {
  if (!inMemorySubscription) {
    return { error: "Нет активной подписки", success: false };
  }

  if (
    !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
    !process.env.VAPID_PRIVATE_KEY
  ) {
    return {
      error: "VAPID ключи не заданы",
      success: false,
    };
  }

  try {
    await webpush.sendNotification(
      inMemorySubscription,
      JSON.stringify({
        body: message,
        icon: "/icons/icon.svg",
        title: "Sklon",
      })
    );

    return { success: true };
  } catch (error) {
    console.error("[PWA] push failed", error);
    return {
      error: "Не удалось отправить уведомление",
      success: false,
    };
  }
}
