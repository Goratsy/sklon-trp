'use client';

import type { DateRange } from 'react-day-picker';

import { useParams, useRouter } from 'next/navigation';
import * as React from 'react';
import { createPortal } from 'react-dom';

import { ScheduleInstructionModal } from '@/features/instructor/pages/schedule/schedule-instruction-modal';
import { TemplateFormDrawerContent } from '@/features/instructor/pages/schedule/templates';
import { TemplateInstallPageView } from '@/features/instructor/pages/schedule/templates/template-install-page-view';
import { Button, Drawer, DrawerContent, DrawerTitle, Typography } from '@/shared/ui';

type Mode = 'period' | 'single';

interface Template {
  id: string;
  name: string;
  items?: { startTime: string; endTime: string }[];
  selectedInstructorIds?: string[];
}

interface Period {
  id: string;
  startTime: string;
  endTime: string;
}

const ADMIN_TEMPLATES_STORAGE_KEY = 'admin-schedule-templates';

function loadTemplatesFromStorage(): Template[] {
  if (globalThis.window === undefined) return [];
  try {
    const raw = localStorage.getItem(ADMIN_TEMPLATES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Моковые данные для инструкторов
const mockInstructors = [
  { id: '1', name: 'Петросян Гор Каренович' },
  { id: '2', name: 'Птицын Савелий Алексеевич' },
  { id: '3', name: 'Солженицын Вячеслав Павлович' },
  { id: '4', name: 'Степанко Ярослав Юрьевич' },
  { id: '5', name: 'Уталиев Абдула Рахимович' },
  { id: '6', name: 'Наумов Степан Николаевич' },
  { id: '7', name: 'Рамазанов Марат Рамзанович' },
  { id: '8', name: 'Редих Макар Алексеевич' },
  { id: '9', name: 'Сиротин Олег Юрьевич' },
  { id: '10', name: 'Трухин Павел Валерьевич' },
];

// Данные для каждого шаблона: выбранные даты в зависимости от режима
interface TemplateData {
  periodRange: DateRange | undefined;
  singleDates: Date[];
}

export function AdminTemplateInstall(): React.JSX.Element {
  const router = useRouter();
  const params = useParams();
  const templateIdFromUrl = params?.templateId as string | undefined;

  // Инициализируем константами, чтобы сервер и клиент совпадали при гидрации; из localStorage — после монтирования
  const [templates, setTemplates] = React.useState<Template[]>([]);
  const [currentTemplateId, setCurrentTemplateId] = React.useState(templateIdFromUrl ?? '');
  const [mode, setMode] = React.useState<Mode>('period');
  const [currentMonth, setCurrentMonth] = React.useState(new Date(2025, 0, 1)); // Январь 2025
  const [isSuccessModalOpen, setIsSuccessModalOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [mainSelectedInstructorIds, setMainSelectedInstructorIds] = React.useState<string[]>([]);

  // Состояния для модального окна добавления/редактирования шаблона
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = React.useState(false);
  const [templateName, setTemplateName] = React.useState('');
  const [selectedInstructorIds, setSelectedInstructorIds] = React.useState<string[]>([]);
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);
  const [isInstructionModalOpen, setIsInstructionModalOpen] = React.useState(false);

  // Храним данные для каждого шаблона (календарь)
  const [templatesData, setTemplatesData] = React.useState<Record<string, TemplateData>>({});

  React.useEffect(() => setMounted(true), []);

  // После гидрации подставляем шаблоны из localStorage (избегаем hydration mismatch)
  React.useEffect(() => {
    const loaded = loadTemplatesFromStorage();
    setTemplates(loaded);
    const initial: Record<string, TemplateData> = {};
    for (const t of loaded) {
      initial[t.id] = { periodRange: undefined, singleDates: [] };
    }
    setTemplatesData((prev) => ({ ...prev, ...initial }));
    setCurrentTemplateId((id) => templateIdFromUrl || id || loaded[0]?.id || '');
  }, [templateIdFromUrl]);

  // Синхронизируем текущий шаблон с URL (при переходе по клику на шаблон открывается именно он)
  React.useEffect(() => {
    if (templateIdFromUrl) setCurrentTemplateId(templateIdFromUrl);
  }, [templateIdFromUrl]);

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

  // Функция для проверки, является ли дата недоступной (перенесена выше для использования в useEffect)
  const isUnavailableDateMemo = React.useCallback((date: Date) => {
    const dateStr = `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`;
    const unavailable = [25, 26, 27, 30].map((day) => new Date(2025, 0, day));
    return unavailable.some((unavailDate) => {
      const unavailStr = `${unavailDate.getDate()}.${unavailDate.getMonth() + 1}.${unavailDate.getFullYear()}`;
      return dateStr === unavailStr;
    });
  }, []);

  // Автоматически переключаем календарь на месяц с выбранными датами
  React.useEffect(() => {
    if (mode === 'period' && selectedRange?.from) {
      setCurrentMonth(new Date(selectedRange.from));
    } else if (mode === 'single' && selectedDates.length > 0) {
      setCurrentMonth(new Date(selectedDates[0]));
    }
  }, [mode, selectedRange, selectedDates, currentTemplateId]);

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
        // Исключаем недоступные даты
        if (!isUnavailableDateMemo(currentDate)) {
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
          // Обновляем при переключении режима на single
          updated[currentTemplateId].singleDates = dates;
          return updated;
        });
      }
    }
    prevModeRef.current = mode;
  }, [mode, selectedRange, currentTemplateId, isUnavailableDateMemo]);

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
      router.replace(`/admin/schedule/templates/${templateId}/install`);
    },
    [router],
  );

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleInstall = React.useCallback(() => {
    // TODO: Реализовать установку шаблона через API
    setIsSuccessModalOpen(true);
  }, []);

  const handleGoToMain = React.useCallback(() => {
    setIsSuccessModalOpen(false);
    router.push('/admin');
  }, [router]);

  const handleEditSchedule = React.useCallback(() => {
    setIsSuccessModalOpen(false);
    router.push('/admin/schedule');
  }, [router]);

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

  const openEdit = React.useCallback((template: Template) => {
    // Закрываем модалку подтверждения, если она была открыта
    setIsConfirmDialogOpen(false);
    setTemplateName(template.name);
    setSelectedInstructorIds([]);
    setPeriods([{ endTime: '11:00', id: '1', startTime: '09:00' }]);
    setEditingId(template.id);
    setIsCreatingNew(false);
  }, []);

  const handleAddTemplate = React.useCallback(() => {
    setTemplateName('');
    setSelectedInstructorIds([]);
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

  const handleSave = React.useCallback(() => {
    // TODO: Реализовать сохранение шаблона через API
    setEditingId(null);
    setIsCreatingNew(false);
  }, []);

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
    <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col items-center px-[25px] py-4 bg-background">
      <div className="mx-auto w-full max-w-maximum">
        <Button className="w-full" onClick={handleInstall} size="default" variant="confirm">
          Установить
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <TemplateInstallPageView
        backLinkHref="/admin/schedule/templates"
        currentMonth={currentMonth}
        currentTemplateId={currentTemplateId}
        installSection={installSection}
        instructorSelect={{
          instructors: mockInstructors,
          onSelectionChange: setMainSelectedInstructorIds,
          selectedInstructorIds: mainSelectedInstructorIds,
        }}
        mode={mode}
        onAddTemplate={handleAddTemplate}
        onDateChange={handleDateChange}
        onEditTemplate={(t) => {
          const full = templates.find((x) => x.id === t.id);
          if (full) openEdit(full);
        }}
        onInfoClick={handleInfoClick}
        onModeChange={setMode}
        onMonthChange={setCurrentMonth}
        onTemplateChange={handleTemplateChange}
        selectedDates={selectedDates}
        selectedPeriodText={selectedPeriodText}
        selectedRange={selectedRange}
        showInstructorSelect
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
              instructorSelect={{
                instructors: mockInstructors,
                onSelectionChange: setSelectedInstructorIds,
                selectedInstructorIds,
              }}
              isCreatingNew={isCreatingNew}
              onAddPeriod={handleAddPeriod}
              onCloseClick={handleCloseClick}
              onPeriodChange={handlePeriodChange}
              onRemovePeriod={handleRemovePeriod}
              onSave={handleSave}
              onTemplateNameChange={setTemplateName}
              periods={periods}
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
