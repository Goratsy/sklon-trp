'use client';

import { X } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { InstallPromptContent } from './install-prompt/components/install-prompt-content';
import { useInstallPrompt } from './install-prompt/hooks/use-install-prompt';

/**
 * Компонент для отображения подсказки об установке PWA приложения
 * Показывается только на главных страницах инструктора и клиента
 * @returns JSX элемент с подсказкой об установке или undefined
 */
export function InstallPrompt() {
  const pathname = usePathname();
  const { deferredPrompt, handleDismiss, handleInstallClick, isDismissed, showIosInstructions } =
    useInstallPrompt();

  // Показываем только на главных страницах
  const isMainPage = pathname === '/' || pathname === '/instructor';

  if (
    !isMainPage ||
    isDismissed ||
    (!deferredPrompt && !showIosInstructions)
  ) {
    return undefined;
  }

  return (
    <div className="fixed bottom-24 left-4 right-4 z-40 max-w-sm mx-auto rounded-2xl bg-white/95 p-4 text-sm text-slate-900 shadow-lg backdrop-blur">
      <button
        aria-label="Закрыть"
        className="absolute right-2 top-2 flex items-center justify-center size-6 rounded-full hover:bg-slate-100 transition-colors"
        onClick={handleDismiss}
        type="button"
      >
        <X className="size-4 text-slate-600" />
      </button>
      <InstallPromptContent
        deferredPrompt={Boolean(deferredPrompt)}
        onInstallClick={handleInstallClick}
        showIosInstructions={showIosInstructions}
      />
    </div>
  );
}
