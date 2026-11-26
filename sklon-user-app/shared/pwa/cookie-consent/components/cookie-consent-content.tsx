import { Button } from '@/shared/ui';

interface CookieConsentContentProps {
  cookiesLink: string;
  personalDataLink: string;
  onAccept: () => void;
}

/**
 * Компонент содержимого баннера согласия на cookies и обработку персональных данных
 * @param props - Свойства компонента
 * @param props.cookiesLink - Ссылка на согласие по cookies
 * @param props.personalDataLink - Ссылка на соглашение по персональным данным
 * @param props.onAccept - Обработчик согласия пользователя
 * @returns JSX элемент содержимого баннера
 */
export function CookieConsentContent({
  cookiesLink,
  onAccept,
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
      <Button
        className="rounded-full font-medium mt-2"
        onClick={onAccept}
        size="md"
        type="button"
        variant="confirm"
      >
        Принимаю условия
      </Button>
    </>
  );
}
