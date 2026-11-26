import { Button, Checkbox } from '@/shared/ui';

interface CookieConsentContentProps {
  consentChecked: boolean;
  cookiesLink: string;
  personalDataLink: string;
  onConsentChange: (checked: boolean) => void;
  onAccept: () => void;
}

/**
 * Компонент содержимого баннера согласия на cookies и обработку персональных данных
 * @param props - Свойства компонента
 * @param props.consentChecked - Состояние обязательного чекбокса согласия
 * @param props.cookiesLink - Ссылка на согласие по cookies
 * @param props.personalDataLink - Ссылка на соглашение по персональным данным
 * @param props.onConsentChange - Обработчик изменения состояния чекбокса
 * @param props.onAccept - Обработчик согласия пользователя
 * @returns JSX элемент содержимого баннера
 */
export function CookieConsentContent({
  consentChecked,
  cookiesLink,
  onAccept,
  onConsentChange,
  personalDataLink,
}: CookieConsentContentProps) {
  return (
    <>
      <p className="font-semibold">Мы используем cookies</p>
      <p className="mt-1 text-slate-600">
        Продолжая пользоваться приложением, вы{' '}
        <a
          className="underline underline-offset-2"
          href={cookiesLink || '#'}
          rel="noreferrer"
          target="_blank"
        >
          соглашаетесь с использованием cookies
        </a>{' '}
        и{' '}
        <a
          className="underline underline-offset-2"
          href={personalDataLink || '#'}
          rel="noreferrer"
          target="_blank"
        >
          обработкой персональных данных
        </a>{' '}
        для работы сервиса.
      </p>
      <label className="my-3 flex items-center gap-1.5 text-slate-700">
        <Checkbox checked={consentChecked} className="size-4" onCheckedChange={onConsentChange} />
        <span>Подтверждаю согласие с условиями выше</span>
      </label>
      <Button
        className="rounded-full font-medium"
        disabled={!consentChecked}
        onClick={onAccept}
        size="md"
        type="button"
        variant="confirm"
      >
        Понятно
      </Button>
    </>
  );
}
