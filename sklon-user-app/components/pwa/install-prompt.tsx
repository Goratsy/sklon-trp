"use client";

import { useEffect, useState } from "react";

type PromptEvent = Event & {
  prompt: () => void;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const isIos = () => {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
};

const isInStandaloneMode = () => {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone: boolean }).standalone === true
  );
};

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<PromptEvent | null>(
    null,
  );
  const [showIosInstructions, setShowIosInstructions] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (event: PromptEvent) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    window.addEventListener("beforeinstallprompt", handler);

    if (isIos() && !isInStandaloneMode()) {
      setShowIosInstructions(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  if (!deferredPrompt && !showIosInstructions) {
    return null;
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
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
