/**
 * Ключ для id инструктора при создании заказа от имени админа.
 * Пишем в sessionStorage и localStorage; читаем из обоих (тот же id, что для описания/расписания).
 */
export const ADMIN_CURRENT_INSTRUCTOR_STORAGE_KEY = 'adminCurrentInstructorId';

export function getAdminCurrentInstructorId(): number | null {
  if (globalThis.window === undefined) return null;
  try {
    for (const storage of [globalThis.window.sessionStorage, globalThis.window.localStorage]) {
      const raw = storage.getItem(ADMIN_CURRENT_INSTRUCTOR_STORAGE_KEY);
      if (raw != null) {
        const n = Number(raw);
        if (!Number.isNaN(n) && n > 0) return n;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Id инструктора из текущего URL — тот же источник, что для страниц расписания/описания:
 * /admin/findInstructorBy/57/schedule или /admin/57/schedule → 57
 */
export function getInstructorIdFromPath(): number | null {
  if (globalThis.window === undefined) return null;
  try {
    const path = globalThis.window.location.pathname;
    // findInstructorBy/57/schedule
    const findMatch = path.match(/findInstructorBy\/(\d+)/);
    if (findMatch) {
      const n = Number(findMatch[1]);
      if (!Number.isNaN(n) && n > 0) return n;
    }
    // /admin/57/schedule (LessonBookingSchedule)
    const parts = path.split('/').filter(Boolean);
    if (parts[0] === 'admin' && parts[1] && /^\d+$/.test(parts[1])) {
      const n = Number(parts[1]);
      if (!Number.isNaN(n) && n > 0) return n;
    }
  } catch {
    // ignore
  }
  return null;
}

export function setAdminCurrentInstructorId(id: number): void {
  if (globalThis.window === undefined || id == null || id <= 0) return;
  try {
    const value = String(id);
    globalThis.window.sessionStorage.setItem(ADMIN_CURRENT_INSTRUCTOR_STORAGE_KEY, value);
    globalThis.window.localStorage.setItem(ADMIN_CURRENT_INSTRUCTOR_STORAGE_KEY, value);
  } catch {
    // ignore
  }
}
