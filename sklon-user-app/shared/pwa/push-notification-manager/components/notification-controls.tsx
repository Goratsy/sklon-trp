interface NotificationControlsProps {
  isSubscribed: boolean
  isPending: boolean
  onSubscribe: () => Promise<void>
  onUnsubscribe: () => Promise<void>
  onSendTest: () => void
}

/**
 * Компонент управления подпиской на уведомления
 * @param props - Свойства компонента
 * @returns JSX элемент с кнопками управления
 */
export function NotificationControls({
  isPending,
  isSubscribed,
  onSendTest,
  onSubscribe,
  onUnsubscribe,
}: NotificationControlsProps) {
  return (
    <div className="mt-3 space-y-2">
      <button
        className="w-full rounded-full bg-[#3721DD] px-4 py-2 font-medium transition hover:bg-[#2a1aa8] disabled:opacity-60"
        disabled={isPending}
        onClick={isSubscribed ? onSendTest : onSubscribe}
      >
        {isSubscribed ? 'Отправить тест' : 'Активировать подписку'}
      </button>
      {isSubscribed
        ? (
            <button
              className="w-full rounded-full border border-white/30 px-4 py-2 font-medium text-white/80 transition hover:bg-white/10 disabled:opacity-60"
              disabled={isPending}
              onClick={onUnsubscribe}
            >
              Отключить уведомления
            </button>
          )
        : null}
    </div>
  )
}
