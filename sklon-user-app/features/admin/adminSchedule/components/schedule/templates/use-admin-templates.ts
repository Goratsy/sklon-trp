import { useCallback, useEffect, useRef, useState } from 'react';

interface Period {
  id: string;
  startTime: string;
  endTime: string;
}

export interface AdminTemplate {
  id: string;
  name: string;
  periods?: Period[];
  instructorIds?: string[];
}

const STORAGE_KEY = 'admin_templates';

/**
 * Получает шаблоны из localStorage
 */
function getTemplatesFromStorage(): AdminTemplate[] {
  if (globalThis.window === undefined) {
    return getDefaultTemplates();
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as AdminTemplate[];
    }
  } catch (error) {
    console.error('Ошибка при чтении шаблонов из localStorage:', error);
  }
  return getDefaultTemplates();
}

/**
 * Сохраняет шаблоны в localStorage
 */
function saveTemplatesToStorage(templates: AdminTemplate[]): void {
  if (globalThis.window === undefined) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch (error) {
    console.error('Ошибка при сохранении шаблонов в localStorage:', error);
  }
}

/**
 * Возвращает шаблоны по умолчанию
 */
function getDefaultTemplates(): AdminTemplate[] {
  return [
    {
      id: '1',
      instructorIds: [],
      name: 'Высокий сезон',
      periods: [{ endTime: '18:00', id: '1', startTime: '09:00' }],
    },
    {
      id: '2',
      instructorIds: [],
      name: 'Полный день',
      periods: [
        { endTime: '12:00', id: '1', startTime: '08:00' },
        { endTime: '17:00', id: '2', startTime: '13:00' },
      ],
    },
  ];
}

/**
 * Хук для работы с шаблонами админа
 * Использует localStorage для синхронизации данных между страницами
 * Инициализируется дефолтными значениями для избежания проблем с гидратацией
 */
export function useAdminTemplates() {
  // Инициализируем константой, чтобы сервер и клиент совпадали при гидрации
  const [templates, setTemplates] = useState<AdminTemplate[]>(getDefaultTemplates());
  const [isLoading, setIsLoading] = useState(true);

  // После гидрации подставляем шаблоны из localStorage (избегаем hydration mismatch)
  useEffect(() => {
    // Используем requestAnimationFrame для избежания синхронного setState в эффекте
    const rafId = requestAnimationFrame(() => {
      setTemplates(getTemplatesFromStorage());
      setIsLoading(false);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Защита от записи в localStorage при первой загрузке
  const isFirstTemplatesSyncRef = useRef(true);

  // Сохраняем шаблоны в localStorage при изменении (но не при первой загрузке)
  useEffect(() => {
    if (isFirstTemplatesSyncRef.current) {
      isFirstTemplatesSyncRef.current = false;
      return;
    }
    if (!isLoading) {
      saveTemplatesToStorage(templates);
    }
  }, [templates, isLoading]);

  const create = useCallback(
    (name: string, periods: Period[], instructorIds: string[]) => {
      const newTemplate: AdminTemplate = {
        id: String(Date.now()),
        instructorIds: [...instructorIds],
        name: name.trim(),
        periods: [...periods],
      };
      setTemplates((prev) => [...prev, newTemplate]);
      return { ok: true as const };
    },
    [],
  );

  const update = useCallback(
    (id: string, name: string, periods: Period[], instructorIds: string[]) => {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                instructorIds: [...instructorIds],
                name: name.trim(),
                periods: [...periods],
              }
            : t,
        ),
      );
      return { ok: true as const };
    },
    [],
  );

  const remove = useCallback((id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    return { ok: true as const };
  }, []);

  const getById = useCallback(
    (id: string): AdminTemplate | undefined => {
      return templates.find((t) => t.id === id);
    },
    [templates],
  );

  return {
    create,
    getById,
    isLoading,
    remove,
    templates,
    update,
  };
}
