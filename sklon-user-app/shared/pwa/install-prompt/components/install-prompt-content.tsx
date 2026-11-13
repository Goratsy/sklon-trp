interface InstallPromptContentProps {
  deferredPrompt: boolean;
  showIosInstructions: boolean;
  onInstallClick: () => Promise<void>;
}

/**
 * Компонент содержимого подсказки об установке
 * @param props - Свойства компонента
 * @returns JSX элемент содержимого подсказки
 */
export function InstallPromptContent({
  deferredPrompt,
  onInstallClick,
  showIosInstructions,
}: InstallPromptContentProps) {
  if (deferredPrompt) {
    return (
      <>
        <p className="font-semibold">Установите Sklon как приложение</p>
        <p className="mt-1 text-slate-600">
          Добавьте сервис на главный экран, чтобы получать быстрый доступ к
          занятиям и чатам.
        </p>
        <button
          className="mt-3 w-full rounded-full bg-[#3721DD] px-4 py-2 font-medium text-white transition hover:bg-[#2a1aa8]"
          onClick={onInstallClick}
        >
          Установить
        </button>
      </>
    );
  }

  if (showIosInstructions) {
    return (
      <>
        <p className="font-semibold">Добавьте на экран «Домой»</p>
        <p className="mt-1 text-slate-600">
          Откройте меню «Поделиться» в Safari и выберите «На экран Домой», чтобы
          установить Sklon как приложение.
        </p>
      </>
    );
  }

  return null;
}
