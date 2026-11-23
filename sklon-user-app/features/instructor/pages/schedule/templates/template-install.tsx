'use client';

import type { DateRange } from 'react-day-picker';

import { useParams, useRouter } from 'next/navigation';
import * as React from 'react';
import { createPortal } from 'react-dom';

import { useSchoolInstructors } from '@/features/admin/adminSchedule/hooks/use-school-instructors';
import { useAuth } from '@/shared/auth';
import { templatesApi } from '@/shared/network/shared';
import { Button, Drawer, DrawerContent, DrawerTitle, Typography } from '@/shared/ui';

import { ScheduleInstructionModal } from '../schedule-instruction-modal';
import { useResorts } from '../use-resorts';
import { TemplateFormDrawerContent } from './template-form-drawer-content';
import { TemplateInstallPageView } from './template-install-page-view';
import { useTemplates } from './use-templates';
import { useTemplatesCheck } from './use-templates-check';

type Mode = 'period' | 'single';

interface Period {
  id: string;
  startTime: string;
  endTime: string;
}

interface TemplateData {
  periodRange: DateRange | undefined;
  singleDates: Date[];
}

/** Дата в YYYY-MM-DD */
function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface TemplateInstallProps {
  /**
   * ID инструктора (для админа — ID выбранного инструктора; для инструктора не передаётся)
   */
  instructorId?: number;
}

export function TemplateInstall({ instructorId }: TemplateInstallProps = {}): React.JSX.Element {
  const router = useRouter();
  const params = useParams();
  const urlTemplateId = params?.templateId as string;

  const {
    create,
    isLoading: isLoadingTemplates,
    templates,
    update,
  } = useTemplates(instructorId);
  const { dayKeys, isUnavailable } = useTemplatesCheck(instructorId);
  const { user } = useAuth();
  const { firstResortId } = useResorts();
  const { instructors: schoolInstructors } = useSchoolInstructors();

  // Для админа — выбранные инструкторы для применения шаблона
  const [selectedInstructorIds, setSelectedInstructorIds] = React.useState<string[]>([]);

  // Определяем базовый путь для маршрутов (для админа другой)
  const basePath = instructorId
    ? `/admin/extensiveSearchResult/schedule/templates`
    : `/instructor/schedule/templates`;

  const [currentTemplateId, setCurrentTemplateId] = React.useState(urlTemplateId || '');
  const [mode, setMode] = React.useState<Mode>('period');
  const [currentMonth, setCurrentMonth] = React.useState(() => new Date());
  const [isSuccessModalOpen, setIsSuccessModalOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  // Состояния для модального окна добавления/редактирования шаблона
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = React.useState(false);
  const [templateName, setTemplateName] = React.useState('');
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);
  const [isInstructionModalOpen, setIsInstructionModalOpen] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  // Преобразует время из формата API (HH:mm:ss или HH:mm:ss.SSS) в формат HH:mm для селектов
  const formatTimeForSelect = React.useCallback((timeStr: string): string => {
    if (!timeStr) return '08:00';
    // Если уже в формате HH:mm, возвращаем как есть
    if (/^\d{2}:\d{2}$/.test(timeStr)) {
      return timeStr;
    }
    // Если в формате HH:mm:ss или HH:mm:ss.SSS, берем только HH:mm
    const match = timeStr.match(/^(\d{2}):(\d{2})/);
    if (match) {
      return `${match[1]}:${match[2]}`;
    }
    // Если не удалось распарсить, возвращаем значение по умолчанию
    return '08:00';
  }, []);

  React.useEffect(() => setMounted(true), []);

  // При загрузке шаблонов: проверить urlTemplateId, редирект если нет в списке или пусто
  React.useEffect(() => {
    if (isLoadingTemplates) return;
    const ids = templates.map((t) => t.id);
    if (ids.length === 0) {
      router.replace(`${basePath}${instructorId ? `?instructorId=${instructorId}` : ''}`);
      return;
    }
    if (urlTemplateId && ids.includes(urlTemplateId)) {
      setCurrentTemplateId(urlTemplateId);
      return;
    }
    if (!ids.includes(currentTemplateId)) {
      router.replace(`/instructor/schedule/templates/${ids[0]}/install`);
      setCurrentTemplateId(ids[0]);
    }
  }, [isLoadingTemplates, templates, urlTemplateId, router, currentTemplateId]);

  const [templatesData, setTemplatesData] = React.useState<Record<string, TemplateData>>({});

  // Текущие выбранные значения
  const currentTemplateData = React.useMemo(
    () =>
      templatesData[currentTemplateId] || {
        periodRange: undefined,
        singleDates: [],
      },
    [templatesData, currentTemplateId],
  );
  const selectedRange = currentTemplateData.periodRange;
  // Убеждаемся, что selectedDates всегда массив
  const selectedDates = React.useMemo(
    () => (Array.isArray(currentTemplateData.singleDates) ? currentTemplateData.singleDates : []),
    [currentTemplateData.singleDates],
  );

  // Автоматически переключаем календарь на месяц с выбранными датами при переключении шаблона или режима
  React.useEffect(() => {
    if (mode === 'period' && selectedRange?.from) {
      setCurrentMonth(new Date(selectedRange.from));
    } else if (mode === 'single' && selectedDates.length > 0) {
      setCurrentMonth(new Date(selectedDates[0]));
    }
  }, [mode, selectedRange, selectedDates, currentTemplateId]);

  // При переключении шаблона восстанавливаем выбранные дни для этого шаблона
  React.useEffect(() => {
    const templateData = templatesData[currentTemplateId];
    if (templateData) {
      // Данные уже в currentTemplateData, они автоматически применятся через selectedRange/selectedDates
      // Просто убеждаемся, что календарь обновится
      if (mode === 'period' && templateData.periodRange?.from) {
        setCurrentMonth(new Date(templateData.periodRange.from));
      } else if (mode === 'single' && templateData.singleDates.length > 0) {
        setCurrentMonth(new Date(templateData.singleDates[0]));
      }
    }
  }, [currentTemplateId, templatesData, mode]);

  // При переключении на "Единичные дни" заполняем даты из диапазона, исключая недоступные
  const prevModeRef = React.useRef<Mode>(mode);
  React.useEffect(() => {
    // Синхронизируем при смене режима на 'single', если есть период
    if (
      mode === 'single' &&
      selectedRange?.from &&
      selectedRange?.to &&
      prevModeRef.current !== mode
    ) {
      // Генерируем все даты из диапазона, исключая недоступные
      const dates: Date[] = [];
      const from = new Date(selectedRange.from);
      const to = new Date(selectedRange.to);
      const currentDate = new Date(from);
      currentDate.setHours(0, 0, 0, 0);
      to.setHours(0, 0, 0, 0);

      while (currentDate <= to) {
        if (!isUnavailable(currentDate)) {
          dates.push(new Date(currentDate));
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }

      if (dates.length > 0) {
        setTemplatesData((prev) => {
          const updated = { ...prev };
          if (!updated[currentTemplateId]) {
            updated[currentTemplateId] = { periodRange: selectedRange, singleDates: [] };
          }
          updated[currentTemplateId].singleDates = dates;
          return updated;
        });
      }
    }
    prevModeRef.current = mode;
  }, [mode, selectedRange, currentTemplateId, isUnavailable]);

  const handleDateChange = React.useCallback(
    (dates: Date | Date[] | DateRange | undefined) => {
      setTemplatesData((prev) => {
        const updated = { ...prev };
        if (!updated[currentTemplateId]) {
          updated[currentTemplateId] = { periodRange: undefined, singleDates: [] };
        }

        if (mode === 'period') {
          // В режиме "Период" используем диапазон
          updated[currentTemplateId].periodRange =
            dates && typeof dates === 'object' && 'from' in dates
              ? (dates as DateRange)
              : undefined;
        } else {
          // В режиме "Единичные дни" используем массив дат
          if (Array.isArray(dates)) {
            updated[currentTemplateId].singleDates = dates;
          } else if (
            dates &&
            typeof dates === 'object' &&
            !('from' in dates) &&
            !Array.isArray(dates)
          ) {
            updated[currentTemplateId].singleDates = [dates as Date];
          } else {
            updated[currentTemplateId].singleDates = [];
          }
        }

        return updated;
      });
    },
    [mode, currentTemplateId],
  );

  const handleTemplateChange = React.useCallback(
    (templateId: string) => {
      setCurrentTemplateId(templateId);
    },
    [],
  );

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const [installError, setInstallError] = React.useState<string | null>(null);
  const [isInstalling, setIsInstalling] = React.useState(false);

  const handleInstall = React.useCallback(async () => {
    if (!instructorId && !user?.id) {
      setInstallError('Нужна авторизация');
      return;
    }
    let dates: Date[] = [];
    if (mode === 'period' && selectedRange?.from && selectedRange?.to) {
      const from = new Date(selectedRange.from);
      const to = new Date(selectedRange.to);
      const cur = new Date(from);
      cur.setHours(0, 0, 0, 0);
      to.setHours(0, 0, 0, 0);
      while (cur <= to) {
        dates.push(new Date(cur));
        cur.setDate(cur.getDate() + 1);
      }
    } else if (mode === 'single' && selectedDates.length > 0) {
      dates = [...selectedDates];
    }
    const filtered = dates.filter((d) => !isUnavailable(d));
    const isoDates = filtered.map((d) => toISODate(d));
    if (isoDates.length === 0) {
      setInstallError('Выберите хотя бы одну дату (не красную)');
      return;
    }
    const instructorIdsToApply: number[] = instructorId
      ? selectedInstructorIds.map(Number).filter((id) => !Number.isNaN(id) && id > 0)
      : user?.id
        ? [user.id]
        : [];
    if (instructorIdsToApply.length === 0) {
      setInstallError(instructorId ? 'Выберите хотя бы одного инструктора' : 'Не указан ID инструктора');
      return;
    }
    setIsInstalling(true);
    setInstallError(null);
    try {
      const res = await templatesApi.apply({
        dates: isoDates,
        instructorIds: instructorIdsToApply,
        resortId: firstResortId,
        templateId: currentTemplateId,
      });
      if ('error' in res && res.error) {
        setInstallError('Не удалось установить шаблон');
        return;
      }
      setIsSuccessModalOpen(true);
    } catch {
      setInstallError('Не удалось установить шаблон');
    } finally {
      setIsInstalling(false);
    }
  }, [
    instructorId,
    user?.id,
    selectedInstructorIds,
    mode,
    selectedRange,
    selectedDates,
    isUnavailable,
    currentTemplateId,
    firstResortId,
  ]);

  const handleGoToMain = React.useCallback(() => {
    setIsSuccessModalOpen(false);
    router.push('/instructor');
  }, [router]);

  const handleEditSchedule = React.useCallback(() => {
    setIsSuccessModalOpen(false);
    if (instructorId != null) {
      router.push(`/admin/extensiveSearchResult/schedule?instructorId=${instructorId}`);
    } else {
      router.push('/instructor/schedule');
    }
  }, [router, instructorId]);

  const handleInfoClick = React.useCallback(() => {
    setIsInstructionModalOpen(true);
  }, []);

  // Форматируем выбранный период
  const selectedPeriodText = React.useMemo(() => {
    if (mode === 'period' && selectedRange?.from && selectedRange?.to) {
      const from = selectedRange.from;
      const to = selectedRange.to;
      const formatDate = (date: Date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${day}.${month}`;
      };
      return `${formatDate(from)} – ${formatDate(to)}`;
    } else if (mode === 'single' && selectedDates.length > 0) {
      if (selectedDates.length === 1) {
        const date = selectedDates[0];
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${day}.${month}`;
      } else {
        const sortedDates = [...selectedDates].toSorted((a, b) => a.getTime() - b.getTime());
        const first = sortedDates[0];
        const last = sortedDates.at(-1);
        if (!first || !last) {
          return 'Не выбрано';
        }
        const formatDate = (date: Date) => {
          const day = String(date.getDate()).padStart(2, '0');
          const month = String(date.getMonth() + 1).padStart(2, '0');
          return `${day}.${month}`;
        };
        return `${formatDate(first)} – ${formatDate(last)}`;
      }
    }
    return 'Не выбрано';
  }, [mode, selectedRange, selectedDates]);

  // Форматируем текст с датами для модального окна
  const appliedDatesText = React.useMemo(() => {
    if (mode === 'period' && selectedRange?.from && selectedRange?.to) {
      const from = selectedRange.from;
      const to = selectedRange.to;
      const formatDate = (date: Date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${day}.${month}`;
      };
      return `${formatDate(from)} – ${formatDate(to)}`;
    } else if (mode === 'single' && selectedDates.length > 0) {
      const sortedDates = [...selectedDates].toSorted((a, b) => a.getTime() - b.getTime());
      const formatDate = (date: Date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${day}.${month}`;
      };
      if (sortedDates.length <= 3) {
        return sortedDates.map((date) => formatDate(date)).join(', ');
      }
      const first = sortedDates[0];
      const last = sortedDates.at(-1);
      if (!first || !last) {
        return '';
      }
      return `${formatDate(first)} – ${formatDate(last)}`;
    }
    return '';
  }, [mode, selectedRange, selectedDates]);

  const openEdit = React.useCallback(
    (template: { id: string; name: string; items?: { startTime: string; endTime: string }[] }) => {
      setIsConfirmDialogOpen(false);
      setSaveError(null);
      setTemplateName(template.name);
      const items = template.items?.length
        ? template.items
        : [{ endTime: '11:00', startTime: '09:00' }];
      setPeriods(
        items.map((it, i) => ({
          endTime: formatTimeForSelect(it.endTime),
          id: String(Date.now() + i),
          startTime: formatTimeForSelect(it.startTime),
        })),
      );
      setEditingId(template.id);
      setIsCreatingNew(false);
    },
    [formatTimeForSelect],
  );

  const handleAddTemplate = React.useCallback(() => {
    setSaveError(null);
    setTemplateName('');
    setPeriods([
      { endTime: '11:00', id: Date.now().toString(), startTime: '09:00' },
    ]);
    setIsCreatingNew(true);
    setEditingId('new');
  }, []);

  const handleAddPeriod = React.useCallback(() => {
    setPeriods((prev) => [
      ...prev,
      { endTime: '11:00', id: Date.now().toString(), startTime: '09:00' },
    ]);
  }, []);

  const handleRemovePeriod = React.useCallback((periodId: string) => {
    setPeriods((prev) => prev.filter((p) => p.id !== periodId));
  }, []);

  const handlePeriodChange = React.useCallback(
    (periodId: string, field: keyof Period, value: string) => {
      setPeriods((prev) => prev.map((p) => (p.id === periodId ? { ...p, [field]: value } : p)));
    },
    [],
  );

  const handleSave = React.useCallback(async () => {
    if (!templateName.trim()) {
      setSaveError('Введите название шаблона');
      return;
    }
    if (periods.length === 0) {
      setSaveError('Добавьте хотя бы один период времени');
      return;
    }
    // Проверяем, что время начала меньше времени окончания для каждого периода
    for (const period of periods) {
      const start = period.startTime.split(':').map(Number);
      const end = period.endTime.split(':').map(Number);
      const startMinutes = start[0] * 60 + start[1];
      const endMinutes = end[0] * 60 + end[1];
      if (startMinutes >= endMinutes) {
        setSaveError('Время начала должно быть меньше времени окончания');
        return;
      }
    }
    const items = periods.map((p) => ({ endTime: p.endTime, startTime: p.startTime }));
    setIsSaving(true);
    setSaveError(null);
    try {
      if (isCreatingNew) {
        const result = await create(templateName.trim(), items);
        if (result.ok) {
          setEditingId(null);
          setIsCreatingNew(false);
          setTemplateName('');
          setPeriods([]);
        } else {
          setSaveError(result.error ?? 'Не удалось создать шаблон');
        }
      } else if (editingId && editingId !== 'new') {
        const result = await update(editingId, templateName.trim(), items);
        if (result.ok) {
          setEditingId(null);
          setIsCreatingNew(false);
          setTemplateName('');
          setPeriods([]);
        } else {
          setSaveError(result.error ?? 'Не удалось сохранить шаблон');
        }
      }
    } catch (error_) {
      setSaveError(error_ instanceof Error ? error_.message : 'Произошла ошибка при сохранении');
    } finally {
      setIsSaving(false);
    }
  }, [templateName, periods, isCreatingNew, editingId, create, update]);

  const handleCloseClick = React.useCallback(() => {
    setIsConfirmDialogOpen(true);
  }, []);

  const handleConfirmExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
    setEditingId(null);
    setIsCreatingNew(false);
  }, []);

  const handleCancelExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
  }, []);

  const installSection = (
    <>
      <div className="mb-24 flex flex-col items-center px-4">
        <div className="w-full max-w-maximum">
          <Typography className="text-[12px] leading-relaxed text-destructive">
            * В дни, отмеченные красным цветом установка шаблона недоступна. Даже если вы выбрали
            эти дни, то на них не будет установлен шаблон!
          </Typography>
        </div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col items-center bg-background px-[25px] py-4">
        {installError && (
          <Typography className="mb-2 w-full max-w-maximum text-center text-sm text-destructive">
            {installError}
          </Typography>
        )}
        <div className="mx-auto w-full max-w-maximum">
          <Button
            className="w-full"
            disabled={isInstalling}
            onClick={handleInstall}
            size="default"
            variant="confirm"
          >
            {isInstalling ? 'Установка…' : 'Установить'}
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <TemplateInstallPageView
        backLinkHref={`${basePath}${instructorId ? `?instructorId=${instructorId}` : ''}`}
        calendarKey={`${currentTemplateId}-${mode}`}
        currentMonth={currentMonth}
        currentTemplateId={currentTemplateId}
        dayKeys={dayKeys}
        installSection={installSection}
        instructorSelect={
          instructorId
            ? {
                instructors: schoolInstructors,
                onSelectionChange: setSelectedInstructorIds,
                selectedInstructorIds,
              }
            : undefined
        }
        isLoadingTemplates={isLoadingTemplates}
        mode={mode}
        onAddTemplate={handleAddTemplate}
        onDateChange={handleDateChange}
        onEditTemplate={openEdit}
        onInfoClick={handleInfoClick}
        onModeChange={setMode}
        onMonthChange={setCurrentMonth}
        onTemplateChange={handleTemplateChange}
        selectedDates={selectedDates}
        selectedPeriodText={selectedPeriodText}
        selectedRange={selectedRange}
        showInstructorSelect={!!instructorId}
        templates={templates}
      />

      {/* drawer для добавления/редактирования шаблона */}
      {editingId && mounted && (
        <>
          <Drawer
            direction="bottom"
            onOpenChange={() => {
              setEditingId(null);
              setIsCreatingNew(false);
            }}
            open
          >
            <TemplateFormDrawerContent
              isCreatingNew={isCreatingNew}
              isSaving={isSaving}
              onAddPeriod={handleAddPeriod}
              onCloseClick={handleCloseClick}
              onPeriodChange={handlePeriodChange}
              onRemovePeriod={handleRemovePeriod}
              onSave={handleSave}
              onTemplateNameChange={setTemplateName}
              periods={periods}
              saveError={saveError}
              templateName={templateName}
            />
          </Drawer>

          {/* Модальное окно подтверждения выхода */}
          {isConfirmDialogOpen && mounted && (
            <>
              {/* Блокируем overlay Drawer */}
              <style>{`
                [data-vaul-drawer-wrapper] [data-slot="drawer-overlay"] {
                  pointer-events: none !important;
                }
              `}</style>
              {createPortal(
                <div
                  className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
                  onClick={handleCancelExit}
                  style={{ pointerEvents: 'auto' }}
                >
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/50" style={{ pointerEvents: 'auto' }} />
                  {/* Dialog */}
                  <div
                    className="relative z-10 w-full max-w-[320px] rounded-2xl bg-white p-6 shadow-xl"
                    onClick={(e) => e.stopPropagation()}
                    style={{ pointerEvents: 'auto' }}
                  >
                    <Typography
                      className="text-center"
                      color="black"
                      size="title"
                      variant="p"
                      weight="medium"
                    >
                      Выйти без сохранения?
                    </Typography>
                    <Typography
                      className="mb-2 text-center leading-relaxed"
                      color="black"
                      size="md"
                      variant="p"
                      weight="light"
                    >
                      Если вы выйдете сейчас, все внесённые изменения будут потеряны. Продолжить без
                      сохранения?
                    </Typography>
                    <div className="-mx-6 -mb-6 flex border-t border-secondary">
                      <button
                        className="flex-1 rounded-none border-r border-secondary bg-transparent py-2 text-center text-[14px] font-light text-destructive hover:opacity-70 active:opacity-50 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleConfirmExit();
                        }}
                        type="button"
                      >
                        Выйти
                      </button>
                      <button
                        className="flex-1 rounded-none bg-transparent py-2 text-center text-[14px] font-light text-[#6aa6ff] hover:opacity-70 active:opacity-50 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleCancelExit();
                        }}
                        type="button"
                      >
                        Отмена
                      </button>
                    </div>
                  </div>
                </div>,
                document.body,
              )}
            </>
          )}
        </>
      )}

      {/* Success Modal */}
      {mounted && isSuccessModalOpen && (
        <Drawer direction="bottom" onOpenChange={setIsSuccessModalOpen} open={isSuccessModalOpen}>
          <DrawerContent
            className="max-h-[85vh] md:max-w-maximum md:mx-auto rounded-t-2xl px-5 overflow-y-auto"
            shouldDisplayCloser={false}
          >
            <DrawerTitle className="sr-only">Шаблон успешно применен</DrawerTitle>
            <div className="flex flex-col gap-6 pt-6 pb-8">
              <Typography className="text-center" variant="h3" weight="semibold">
                Шаблон успешно применен!
              </Typography>

              <Typography className="text-center leading-relaxed" weight="light">
                Шаблон был применен на {appliedDatesText}. Определенные даты не вошли в этот список.
              </Typography>

              <button
                className="text-center text-primary hover:opacity-70 active:opacity-50 transition-opacity"
                onClick={handleGoToMain}
                type="button"
              >
                <Typography className="text-primary" weight="light">
                  Перейти на главную
                </Typography>
              </button>

              <div className="flex flex-col gap-4">
                <button
                  className="text-center text-primary hover:opacity-70 active:opacity-50 transition-opacity"
                  onClick={() => setIsSuccessModalOpen(false)}
                  type="button"
                >
                  <Typography className="text-primary" weight="light">
                    Хотите внести дополнительные изменения?
                  </Typography>
                </button>

                <div className="px-[25px] max-w-maximum mx-auto w-full">
                  <Button
                    className="w-full"
                    onClick={handleEditSchedule}
                    size="default"
                    variant="confirm"
                  >
                    Редактировать расписание
                  </Button>
                </div>
              </div>
            </div>
          </DrawerContent>
        </Drawer>
      )}

      {/* Модальное окно с инструкцией */}
      <ScheduleInstructionModal
        onOpenChange={setIsInstructionModalOpen}
        open={isInstructionModalOpen}
      />
    </>
  );
}
