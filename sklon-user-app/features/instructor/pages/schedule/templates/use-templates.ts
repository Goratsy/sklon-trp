'use client';

import { useCallback, useEffect, useState } from 'react';

import type { TemplateResponse } from '@/shared/network/shared';

import { useAuth } from '@/shared/auth';
import { templatesApi } from '@/shared/network/shared';

export function useTemplates() {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const [templates, setTemplates] = useState<TemplateResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    if (isAuthLoading) return;
    if (!isAuthenticated || !user?.id) {
      setTemplates([]);
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const res = await templatesApi.getByInstructor(user.id);
      if ('error' in res && res.error) {
        setError('Не удалось загрузить шаблоны');
        setTemplates([]);
        return;
      }
      const data = res.data as { items?: TemplateResponse[] };
      setTemplates(data?.items ?? []);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : 'Ошибка загрузки');
      setTemplates([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthLoading, isAuthenticated, user?.id]);

  useEffect(() => {
    void fetchTemplates();
  }, [fetchTemplates]);

  const create = useCallback(
    async (name: string, items: { startTime: string; endTime: string }[]) => {
      if (!user?.id) return { error: 'Не авторизован', ok: false as const };
      const res = await templatesApi.createForInstructor({
        instructorId: user.id,
        items,
        name,
      });
      if ('error' in res && res.error) {
        return { error: 'Не удалось создать шаблон', ok: false as const };
      }
      await fetchTemplates();
      return { ok: true as const };
    },
    [user?.id, fetchTemplates],
  );

  const update = useCallback(
    async (id: string, name: string, items: { startTime: string; endTime: string }[]) => {
      const res = await templatesApi.update({ id, items, name });
      if ('error' in res && res.error) {
        return { error: 'Не удалось сохранить шаблон', ok: false as const };
      }
      await fetchTemplates();
      return { ok: true as const };
    },
    [fetchTemplates],
  );

  const remove = useCallback(
    async (id: string) => {
      const res = await templatesApi.delete(id);
      if ('error' in res && res.error) {
        return { error: 'Не удалось удалить шаблон', ok: false as const };
      }
      await fetchTemplates();
      return { ok: true as const };
    },
    [fetchTemplates],
  );

  return {
    create,
    error,
    fetchTemplates,
    isLoading,
    remove,
    templates,
    update,
  };
}
