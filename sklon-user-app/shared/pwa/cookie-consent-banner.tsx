'use client';

import { X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/ui';

import { CookieConsentContent } from './cookie-consent/components/cookie-consent-content';
import { COOKIE_CONSENT_LINKS } from './cookie-consent/config';
import { useCookieConsent } from './cookie-consent/hooks/use-cookie-consent';

/**
 * Баннер согласия на использование cookies и обработку персональных данных.
 * Статус просмотра временно хранится в localStorage до появления API.
 * @returns JSX элемент баннера или undefined
 */
export function CookieConsentBanner() {
  const { handleAccept, isViewed } = useCookieConsent();
  const [consentChecked, setConsentChecked] = useState(false);

  const handleClose = (): void => {
    if (!consentChecked) return;
    handleAccept();
  };

  if (isViewed) {
    return undefined;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 max-w-sm mx-auto rounded-2xl bg-white/95 p-4 text-sm text-slate-900 shadow-lg backdrop-blur">
      <Button
        aria-label="Закрыть"
        className="absolute right-2 top-2 size-6 rounded-full p-0 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
        disabled={!consentChecked}
        onClick={handleClose}
        size="icon"
        type="button"
        variant="icon"
      >
        <X className="size-4 text-slate-600" />
      </Button>
      <CookieConsentContent
        consentChecked={consentChecked}
        cookiesLink={COOKIE_CONSENT_LINKS.cookies}
        onAccept={handleClose}
        onConsentChange={setConsentChecked}
        personalDataLink={COOKIE_CONSENT_LINKS.personalData}
      />
    </div>
  );
}
