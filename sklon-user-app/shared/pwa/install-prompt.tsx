"use client";

import { InstallPromptContent } from "./install-prompt/components/install-prompt-content";
import { useInstallPrompt } from "./install-prompt/hooks/use-install-prompt";

/**
 * Компонент для отображения подсказки об установке PWA приложения
 * @returns JSX элемент с подсказкой об установке или undefined
 */
export function InstallPrompt() {
  const { deferredPrompt, handleInstallClick, showIosInstructions } =
    useInstallPrompt();

  if (!deferredPrompt && !showIosInstructions) {
    return undefined;
  }

  return (
    <div className="fixed bottom-4 left-4 z-[100] max-w-sm rounded-2xl bg-white/95 p-4 text-sm text-slate-900 shadow-lg backdrop-blur">
      <InstallPromptContent
        deferredPrompt={Boolean(deferredPrompt)}
        onInstallClick={handleInstallClick}
        showIosInstructions={showIosInstructions}
      />
    </div>
  );
}
