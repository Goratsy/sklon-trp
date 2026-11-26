import { useSyncExternalStore } from 'react';

const COOKIE_CONSENT_STORAGE_KEY = 'sklon-cookie-consent-viewed';
const COOKIE_CONSENT_CHANGE_EVENT = 'sklon-cookie-consent-changed';

interface CookieConsentStorageValue {
  acceptedAt: string;
  version: number;
}

interface UseCookieConsentReturn {
  isViewed: boolean;
  handleAccept: () => void;
}

const getCookieConsentSnapshot = (): boolean =>
  localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) !== null;

const getCookieConsentServerSnapshot = (): boolean => true;

const subscribeToCookieConsent = (onStoreChange: () => void): (() => void) => {
  globalThis.addEventListener('storage', onStoreChange);
  globalThis.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, onStoreChange);

  return () => {
    globalThis.removeEventListener('storage', onStoreChange);
    globalThis.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, onStoreChange);
  };
};

const acceptCookieConsent = (): void => {
  const value: CookieConsentStorageValue = {
    acceptedAt: new Date().toISOString(),
    version: 1,
  };

  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(value));
  globalThis.dispatchEvent(new Event(COOKIE_CONSENT_CHANGE_EVENT));
};

/**
 * Хук для временного хранения статуса просмотра баннера согласий.
 * Позже localStorage можно заменить на API без изменения UI-компонента.
 */
export function useCookieConsent(): UseCookieConsentReturn {
  const isViewed = useSyncExternalStore(
    subscribeToCookieConsent,
    getCookieConsentSnapshot,
    getCookieConsentServerSnapshot,
  );

  return {
    handleAccept: acceptCookieConsent,
    isViewed,
  };
}
