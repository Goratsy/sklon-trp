import { useEffect, useState } from 'react';

import type { PromptEvent } from '../types';

import { isInStandaloneMode, isIos } from '../utils';

interface UseInstallPromptReturn {
  deferredPrompt: PromptEvent | undefined;
  showIosInstructions: boolean;
  isDismissed: boolean;
  handleInstallClick: () => Promise<void>;
  handleDismiss: () => void;
}

/**
 * Хук для управления установкой PWA приложения
 * @returns Объект с состоянием и обработчиками установки
 */
const DISMISSED_KEY = 'pwa-install-prompt-dismissed';

export function useInstallPrompt(): UseInstallPromptReturn {
  const [deferredPrompt, setDeferredPrompt] = useState<PromptEvent | undefined>(undefined);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [isDismissed, setIsDismissed] = useState(() => {
    if (globalThis.window === undefined) return false;
    return localStorage.getItem(DISMISSED_KEY) === 'true';
  });

  useEffect(() => {
    if (globalThis.window === undefined) return;

    const handler = (event: Event): void => {
      const promptEvent = event as PromptEvent;
      promptEvent.preventDefault();
      setDeferredPrompt(promptEvent);
    };

    globalThis.addEventListener('beforeinstallprompt', handler);

    if (isIos() && !isInStandaloneMode()) {
      // Используем setTimeout для асинхронного обновления состояния
      setTimeout(() => {
        setShowIosInstructions(true);
      }, 0);
    }

    return () => {
      globalThis.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = async (): Promise<void> => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(undefined);
      }
    }
  };

  const handleDismiss = (): void => {
    setIsDismissed(true);
    setDeferredPrompt(undefined);
    setShowIosInstructions(false);
    if (globalThis.window !== undefined) {
      localStorage.setItem(DISMISSED_KEY, 'true');
    }
  };

  return {
    deferredPrompt,
    handleDismiss,
    handleInstallClick,
    isDismissed,
    showIosInstructions,
  };
}
