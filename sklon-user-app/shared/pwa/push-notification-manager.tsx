'use client'

import { NotificationControls } from './push-notification-manager/components/notification-controls'
import { usePushNotifications } from './push-notification-manager/hooks/use-push-notifications'

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

/**
 * Компонент для управления push-уведомлениями
 * @returns JSX элемент с интерфейсом управления уведомлениями или undefined
 */
export function PushNotificationManager() {
  const {
    isPending,
    isSubscribed,
    isSupported,
    permission,
    requestPermission,
    sendTestNotification,
    subscribe,
    unsubscribe,
  } = usePushNotifications()

  if (!isSupported || !VAPID_PUBLIC_KEY) {
    return undefined
  }

  return (
    <div className="fixed bottom-4 right-4 z-[100] w-full max-w-xs rounded-2xl bg-slate-900/90 p-4 text-sm text-white shadow-lg backdrop-blur sm:text-base">
      <p className="font-semibold">Пуш-уведомления</p>
      <p className="mt-1 text-white/80">
        Получайте обновления о занятиях и новых сообщениях.
      </p>

      {permission === 'granted'
        ? (
            <NotificationControls
              isPending={isPending}
              isSubscribed={isSubscribed}
              onSendTest={sendTestNotification}
              onSubscribe={subscribe}
              onUnsubscribe={unsubscribe}
            />
          )
        : (
            <button
              className="mt-3 w-full rounded-full bg-[#3721DD] px-4 py-2 font-medium transition hover:bg-[#2a1aa8] disabled:opacity-60"
              disabled={isPending}
              onClick={requestPermission}
            >
              Включить уведомления
            </button>
          )}
    </div>
  )
}
