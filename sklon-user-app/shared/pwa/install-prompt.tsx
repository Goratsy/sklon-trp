"use client";

import { useEffect, useState } from "react";

type PromptEvent = Event & {
  prompt: () => void;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const isIos = () => {
  if (globalThis.window === undefined) return false;
  return /iphone|ipad|ipod/i.test(globalThis.navigator.userAgent);
};

const isInStandaloneMode = () => {
  if (globalThis.window === undefined) return false;
  return (
    globalThis.matchMedia("(display-mode: standalone)").matches ||
    (globalThis.navigator as unknown as { standalone: boolean }).standalone ===
      true
  );
};

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<PromptEvent | undefined>(
    undefined
  );
  const [showIosInstructions, setShowIosInstructions] = useState(false);

  useEffect(() => {
    if (globalThis.window === undefined) return;

    const handler = (event: PromptEvent) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    globalThis.addEventListener("beforeinstallprompt", handler);

    if (isIos() && !isInStandaloneMode()) {
      // Используем setTimeout для асинхронного обновления состояния
      setTimeout(() => {
        setShowIosInstructions(true);
      }, 0);
    }

    return () => {
      globalThis.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  if (!deferredPrompt && !showIosInstructions) {
    return undefined;
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(undefined);
      }
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-[100] max-w-sm rounded-2xl bg-white/95 p-4 text-sm text-slate-900 shadow-lg backdrop-blur">
      {deferredPrompt ? (
        <>
          <p className="font-semibold">Установите Sklon как приложение</p>
          <p className="mt-1 text-slate-600">
            Добавьте сервис на главный экран, чтобы получать быстрый доступ к
            занятиям и чатам.
          </p>
          <button
            className="mt-3 w-full rounded-full bg-[#3721DD] px-4 py-2 font-medium text-white transition hover:bg-[#2a1aa8]"
            onClick={handleInstallClick}
          >
            Установить
          </button>
        </>
      ) : null}

      {showIosInstructions ? (
        <>
          <p className="font-semibold">Добавьте на экран «Домой»</p>
          <p className="mt-1 text-slate-600">
            Откройте меню «Поделиться» в Safari и выберите «На экран Домой»,
            чтобы установить Sklon как приложение.
          </p>
        </>
      ) : null}
    </div>
  );
}
