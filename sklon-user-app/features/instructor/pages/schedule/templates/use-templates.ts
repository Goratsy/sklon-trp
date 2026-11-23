'use client';

import { useCallback, useEffect, useState } from 'react';

import type { TemplateResponse } from '@/shared/network/shared';

import { useCurrentSchool } from '@/features/admin/adminSchedule/hooks/use-current-school';
import { useAuth } from '@/shared/auth';
import { templatesApi } from '@/shared/network/shared';

/**
 * Один хук для инструктора и админа.
 * - Инструктор (instructorId не передаём): getByInstructor(user.id), createForInstructor(user.id, ...).
 * - Админ (instructorId передаём с страницы): getBySchool(schoolId), createForSchool(schoolId, ...).
 */
export function useTemplates(instructorId?: number) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const { isLoading: isLoadingSchool, schoolId } = useCurrentSchool();
  const [templates, setTemplates] = useState<TemplateResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = instructorId !== undefined;

  const fetchTemplates = useCallback(async () => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      setTemplates([]);
      setIsLoading(false);
      return;
    }
    if (isAdmin) {
      if (isLoadingSchool || schoolId == null) {
        setIsLoading(true);
        return;
      }
      try {
        setIsLoading(true);
        setError(null);
        const res = await templatesApi.getBySchool(schoolId);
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
      return;
    }
    if (!user?.id) {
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
  }, [isAuthLoading, isAuthenticated, isAdmin, isLoadingSchool, schoolId, user?.id]);

  useEffect(() => {
    void fetchTemplates();
  }, [fetchTemplates]);

  const create = useCallback(
    async (name: string, items: { startTime: string; endTime: string }[]) => {
      if (isAdmin) {
        if (schoolId == null) return { error: 'Школа не загружена', ok: false as const };
        const res = await templatesApi.createForSchool({
          items,
          name,
          schoolId,
        });
        if ('error' in res && res.error) {
          return { error: 'Не удалось создать шаблон', ok: false as const };
        }
        await fetchTemplates();
        return { ok: true as const };
      }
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
    [isAdmin, schoolId, user?.id, fetchTemplates],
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
