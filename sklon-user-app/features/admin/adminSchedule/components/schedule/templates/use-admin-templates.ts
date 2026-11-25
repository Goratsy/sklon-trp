import { useCallback, useEffect, useState } from 'react';

import type { TemplateResponse } from '@/shared/network/shared';

import { api } from '@/shared/api';
import { templatesApi } from '@/shared/network/shared';
import { mergeTimeIntervals } from '@/features/instructor/pages/schedule/templates/merge-template-intervals';

export interface Period {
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

function formatTimeFromApi(timeStr: string): string {
  if (!timeStr) return '08:00';
  if (/^\d{2}:\d{2}$/.test(timeStr)) return timeStr;
  const match = timeStr.match(/^(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : '08:00';
}

function templateResponseToAdmin(t: TemplateResponse): AdminTemplate {
  const items = t.items?.length
    ? t.items
    : [{ endTime: '11:00', startTime: '09:00' }];
  return {
    id: String(t.id ?? ''),
    instructorIds: [],
    name: t.name ?? '',
    periods: items.map((it, i) => ({
      endTime: formatTimeFromApi(it.endTime),
      id: String(i),
      startTime: formatTimeFromApi(it.startTime),
    })),
  };
}

/**
 * Хук для работы с шаблонами админа (бэкенд: шаблоны школы).
 */
export function useAdminTemplates() {
  const [schoolId, setSchoolId] = useState<number | null>(null);
  const [templates, setTemplates] = useState<AdminTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    try {
      setError(null);
      const schoolRes = await api.schools.getCurrent();
      if ('error' in schoolRes && schoolRes.error) {
        setError('Не удалось загрузить школу');
        setTemplates([]);
        setSchoolId(null);
        return;
      }
      const schoolData = 'data' in schoolRes ? schoolRes.data : null;
      const school = schoolData?.items?.[0];
      const id = school?.id;
      if (id == null) {
        setError('Школа не найдена');
        setTemplates([]);
        setSchoolId(null);
        return;
      }
      setSchoolId(id);

      const res = await templatesApi.getBySchool(id);
      if ('error' in res && res.error) {
        setError('Не удалось загрузить шаблоны');
        setTemplates([]);
        return;
      }
      const data = res.data as { items?: TemplateResponse[] };
      const list = data?.items ?? [];
      setTemplates(list.map((t) => templateResponseToAdmin(t)));
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : 'Ошибка загрузки');
      setTemplates([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTemplates();
  }, [fetchTemplates]);

  const create = useCallback(
    async (
      name: string,
      periods: Period[],
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- сигнатура для совместимости с UI
      _instructorIds: string[],
    ): Promise<{ ok: true } | { error: string; ok: false }> => {
      if (schoolId == null) return { error: 'Школа не загружена', ok: false };
      const rawItems = periods.map((p) => ({ endTime: p.endTime, startTime: p.startTime }));
      const items = mergeTimeIntervals(rawItems);
      const res = await templatesApi.createForSchool({
        items,
        name: name.trim(),
        schoolId,
      });
      if ('error' in res && res.error) {
        return { error: 'Не удалось создать шаблон', ok: false };
      }
      await fetchTemplates();
      return { ok: true };
    },
    [schoolId, fetchTemplates],
  );

  const update = useCallback(
    async (
      id: string,
      name: string,
      periods: Period[],
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- сигнатура для совместимости с UI
      _instructorIds?: string[],
    ): Promise<{ ok: true } | { error: string; ok: false }> => {
      const rawItems = periods.map((p) => ({ endTime: p.endTime, startTime: p.startTime }));
      const items = mergeTimeIntervals(rawItems);
      const res = await templatesApi.update({ id, items, name: name.trim() });
      if ('error' in res && res.error) {
        return { error: 'Не удалось сохранить шаблон', ok: false };
      }
      await fetchTemplates();
      return { ok: true };
    },
    [fetchTemplates],
  );

  const remove = useCallback(
    async (id: string): Promise<{ ok: true } | { error: string; ok: false }> => {
      const res = await templatesApi.delete(id);
      if ('error' in res && res.error) {
        return { error: 'Не удалось удалить шаблон', ok: false };
      }
      await fetchTemplates();
      return { ok: true };
    },
    [fetchTemplates],
  );

  const getById = useCallback(
    (id: string): AdminTemplate | undefined => {
      return templates.find((t) => t.id === id);
    },
    [templates],
  );

  return {
    create,
    error,
    fetchTemplates,
    getById,
    isLoading,
    remove,
    schoolId,
    templates,
    update,
  };
}
