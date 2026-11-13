/**
 * Проверяет, является ли устройство iOS
 * @returns true, если устройство iOS, иначе false
 */
export function isIos(): boolean {
  if (globalThis.window === undefined) return false;
  return /iphone|ipad|ipod/i.test(globalThis.navigator.userAgent);
}

/**
 * Проверяет, запущено ли приложение в standalone режиме
 * @returns true, если приложение в standalone режиме, иначе false
 */
export function isInStandaloneMode(): boolean {
  if (globalThis.window === undefined) return false;
  return (
    globalThis.matchMedia("(display-mode: standalone)").matches ||
    (globalThis.navigator as unknown as { standalone: boolean }).standalone ===
      true
  );
}
