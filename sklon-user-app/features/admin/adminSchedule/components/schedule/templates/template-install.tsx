'use client';

import type { DateRange } from 'react-day-picker';

import { FilePen, Info, Plus } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import * as React from 'react';
import { createPortal } from 'react-dom';

import { useCurrentSchool } from '@/features/admin/adminSchedule/hooks/use-current-school';
import { useSchoolInstructors } from '@/features/admin/adminSchedule/hooks/use-school-instructors';
import { ScheduleInstructionModal } from '@/features/instructor/pages/schedule/schedule-instruction-modal';
import { TemplateFormDrawerContent } from '@/features/instructor/pages/schedule/templates/template-form-drawer-content';
import { templatesApi } from '@/shared/network/shared';
import {
  Button,
  Calendar,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerLayout,
  DrawerTitle,
  InstructorSelect,
  Label,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';
import '@/features/instructor/pages/schedule/calendar.css';

import { type AdminTemplate, type Period, useAdminTemplates } from './use-admin-templates';

type Mode = 'period' | 'single';

/** Дата в YYYY-MM-DD */
function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Данные для каждого шаблона: выбранные даты в зависимости от режима
interface TemplateData {
  periodRange: DateRange | undefined;
  singleDates: Date[];
}

export function AdminTemplateInstall(): React.JSX.Element {
  const router = useRouter();
  const params = useParams();
  const templateId = params?.templateId as string;
  const { create, templates, update } = useAdminTemplates();

  // Устанавливаем текущий шаблон из URL или первый доступный
  // Инициализируем безопасно для избежания проблем с гидратацией
  // Всегда начинаем с null на сервере и клиенте, обновляем в useEffect
  const [currentTemplateId, setCurrentTemplateId] = React.useState<string | null>(null);

  // Обновляем currentTemplateId когда шаблоны загружены
  // Выполняется только на клиенте после гидратации
  React.useEffect(() => {
    if (templates.length === 0) return;
    
    // Если есть templateId в URL и он существует в шаблонах, используем его
    if (templateId && templates.some((t) => t.id === templateId)) {
      setCurrentTemplateId(templateId);
    } 
    // Если currentTemplateId не установлен или не существует в шаблонах, используем первый
    else if (!currentTemplateId || !templates.some((t) => t.id === currentTemplateId)) {
      setCurrentTemplateId(templates[0]!.id);
    }
  }, [templateId, templates, currentTemplateId]);
  const [mode, setMode] = React.useState<Mode>('period');
  const [currentMonth, setCurrentMonth] = React.useState(() => new Date());
  const [isSuccessModalOpen, setIsSuccessModalOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [mainSelectedInstructorIds, setMainSelectedInstructorIds] = React.useState<string[]>([]);
  const { instructors } = useSchoolInstructors();
  const { resortId } = useCurrentSchool();
  const [installError, setInstallError] = React.useState<string | null>(null);
  const [isInstalling, setIsInstalling] = React.useState(false);

  // Состояния для модального окна добавления/редактирования шаблона
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = React.useState(false);
  const [templateName, setTemplateName] = React.useState('');
  const [selectedInstructorIds, setSelectedInstructorIds] = React.useState<string[]>([]);
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);
  const [isInstructionModalOpen, setIsInstructionModalOpen] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  React.useEffect(() => setMounted(true), []);

  // Храним данные для каждого шаблона (выбранные даты в календаре)
  // Инициализируем пустым объектом, чтобы избежать несоответствия гидратации
  const [templatesData, setTemplatesData] = React.useState<Record<string, TemplateData>>({});

  // Инициализируем данные для новых шаблонов при их появлении
  React.useEffect(() => {
    setTemplatesData((prev) => {
      const updated = { ...prev };
      let hasChanges = false;
      for (const t of templates) {
        if (!updated[t.id]) {
          updated[t.id] = {
            periodRange: undefined,
            singleDates: [],
          };
          hasChanges = true;
        }
      }
      return hasChanges ? updated : prev;
    });
  }, [templates]);

  // Текущие выбранные значения
  const currentTemplateData = React.useMemo(() => {
    if (!currentTemplateId) {
      return {
        periodRange: undefined,
        singleDates: [],
      };
    }
    const templateId = currentTemplateId; // TypeScript guard
    return templatesData[templateId] || {
      periodRange: undefined,
      singleDates: [],
    };
  }, [templatesData, currentTemplateId]);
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
    // При переключении шаблона обновляем месяц календаря
    // Если у нового шаблона нет выбранных дат, оставляем текущий месяц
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

      if (dates.length > 0 && currentTemplateId) {
        setTemplatesData((prev) => {
          const updated = { ...prev };
          const templateId = currentTemplateId; // TypeScript guard
          if (!updated[templateId]) {
            updated[templateId] = { periodRange: selectedRange, singleDates: [] };
          }
          // Обновляем при переключении режима на single
          updated[templateId].singleDates = dates;
          return updated;
        });
      }
    }
    prevModeRef.current = mode;
  }, [mode, selectedRange, currentTemplateId, isUnavailableDateMemo]);

  const handleDateChange = React.useCallback(
    (dates: Date | Date[] | DateRange | undefined) => {
      if (!currentTemplateId) return;
      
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
      // Инициализируем данные для нового шаблона, если их еще нет
      setTemplatesData((prev) => {
        if (!prev[templateId]) {
          return {
            ...prev,
            [templateId]: {
              periodRange: undefined,
              singleDates: [],
            },
          };
        }
        return prev;
      });
      setCurrentTemplateId(templateId);
      // Обновляем URL при переключении шаблона
      router.push(`/admin/schedule/templates/${templateId}/install`);
    },
    [router],
  );

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleInstall = React.useCallback(async () => {
    if (!currentTemplateId) return;
    if (resortId == null || resortId === 0) {
      setInstallError('Курорт не найден. Зайдите на страницу расписания и обновите страницу.');
      return;
    }
    if (mainSelectedInstructorIds.length === 0) {
      setInstallError('Выберите хотя бы одного инструктора');
      return;
    }
    let dates: Date[];
    if (mode === 'period' && selectedRange?.from && selectedRange?.to) {
      const from = new Date(selectedRange.from);
      const to = new Date(selectedRange.to);
      const arr: Date[] = [];
      const cur = new Date(from);
      cur.setHours(0, 0, 0, 0);
      to.setHours(23, 59, 59, 999);
      while (cur <= to) {
        if (!isUnavailableDateMemo(cur)) arr.push(new Date(cur));
        cur.setDate(cur.getDate() + 1);
      }
      dates = arr;
    } else {
      dates = selectedDates.filter((d) => !isUnavailableDateMemo(d));
    }
    const isoDates = dates.map((d) => toISODate(d));
    if (isoDates.length === 0) {
      setInstallError('Выберите хотя бы одну дату (не красную)');
      return;
    }
    const instructorIds = mainSelectedInstructorIds
      .map(Number)
      .filter((n) => !Number.isNaN(n) && n > 0);
    if (instructorIds.length === 0) {
      setInstallError('Выберите хотя бы одного инструктора');
      return;
    }
    setIsInstalling(true);
    setInstallError(null);
    try {
      const res = await templatesApi.apply({
        dates: isoDates,
        instructorIds,
        resortId,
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
    currentTemplateId,
    mainSelectedInstructorIds,
    mode,
    resortId,
    selectedRange,
    selectedDates,
    isUnavailableDateMemo,
  ]);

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

  const openEdit = React.useCallback(
    (template: AdminTemplate) => {
      // Закрываем модалку подтверждения, если она была открыта
      setIsConfirmDialogOpen(false);
      setTemplateName(template.name);
      setSelectedInstructorIds(template.instructorIds || []);
      setPeriods(template.periods || [{ endTime: '11:00', id: '1', startTime: '09:00' }]);
      setEditingId(template.id);
      setIsCreatingNew(false);
    },
    [],
  );

  const handleAddTemplate = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
    setSaveError(null);
    setTemplateName('');
    setSelectedInstructorIds([]);
    setPeriods([{ endTime: '11:00', id: Date.now().toString(), startTime: '09:00' }]);
    setIsCreatingNew(true);
    setEditingId('new');
  }, []);

  const handleAddPeriod = React.useCallback(() => {
    setPeriods((prev) => [
      ...prev,
      {
        endTime: '11:00',
        id: Date.now().toString(),
        startTime: '09:00',
      },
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

    setIsSaving(true);
    setSaveError(null);
    try {
      if (isCreatingNew) {
        const result = await create(templateName.trim(), periods, selectedInstructorIds);
        if (result.ok) {
          setEditingId(null);
          setIsCreatingNew(false);
          setTemplateName('');
          setSelectedInstructorIds([]);
          setPeriods([]);
        } else {
          setSaveError(result.error ?? 'Не удалось создать шаблон');
        }
      } else if (editingId && editingId !== 'new') {
        const result = await update(editingId, templateName.trim(), periods, selectedInstructorIds);
        if (result.ok) {
          setEditingId(null);
          setIsCreatingNew(false);
          setTemplateName('');
          setSelectedInstructorIds([]);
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
  }, [templateName, periods, selectedInstructorIds, isCreatingNew, editingId, create, update]);

  const handleCloseClick = React.useCallback(() => {
    setIsConfirmDialogOpen(true);
  }, []);

  const handleConfirmExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
    setSaveError(null);
    setEditingId(null);
    setIsCreatingNew(false);
  }, []);

  const handleCancelExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24 relative w-full max-w-maximum mx-auto">
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4">
        <BackLink href="/admin/schedule/templates" />
        <Typography
          className="absolute left-1/2 -translate-x-1/2 text-center"
          color="primary"
          variant="h2"
          weight="medium"
        >
          Шаблоны
        </Typography>
        <button
          aria-label="Информация"
          className="flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
          onClick={handleInfoClick}
          type="button"
        >
          <Info className="size-5" />
        </button>
      </div>

      {/* template selector */}
      <div className="flex flex-col items-center px-4 mb-4">
        <div className="w-full max-w-maximum flex flex-col gap-3" suppressHydrationWarning>
          {templates.map((template) => (
            <div
              className={`flex items-center justify-between rounded-xl px-4 h-[47px] transition-colors cursor-pointer
                ${currentTemplateId === template.id ? 'bg-orange' : 'bg-white border border-secondary'}`}
              key={template.id}
              onClick={() => handleTemplateChange(template.id)}
            >
              <div className="flex-1 flex items-center h-full">
                <Typography
                  className={
                    currentTemplateId === template.id ? 'text-white' : 'text-secondary-foreground'
                  }
                  weight="medium"
                >
                  {template.name}
                </Typography>
              </div>
              <button
                className="size-8 flex items-center justify-center rounded-md shrink-0 z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  openEdit(template);
                }}
                type="button"
              >
                <FilePen
                  className={`size-5 ${currentTemplateId === template.id ? 'text-white' : 'text-black'}`}
                />
              </button>
            </div>
          ))}
        </div>
        {/* add button - по центру */}
        <div className="flex justify-center mt-6">
          <Button
            className="justify-center bg-button-blue text-white hover:opacity-90 w-auto"
            onClick={handleAddTemplate}
            size="md"
            variant="custom"
          >
            <span>Добавить шаблон</span>
            <Plus className="size-5 ml-1" />
          </Button>
        </div>

        {/* Поле выбора инструкторов */}
        <div className="w-full max-w-maximum flex items-center justify-between mt-6 px-4">
          <Label className="text-[14px] font-normal">Инструкторы</Label>
          <InstructorSelect
            instructors={instructors}
            onSelectionChange={setMainSelectedInstructorIds}
            selectedInstructorIds={mainSelectedInstructorIds}
          />
        </div>
      </div>

      {installError && (
        <Typography className="px-4 mb-2 text-center text-destructive text-sm">
          {installError}
        </Typography>
      )}

      {/* segmented */}
      <div className="flex flex-col items-center px-4 mb-4 w-full max-w-maximum mx-auto">
        <div className="w-full">
          <div className="flex gap-2">
            {(['period', 'single'] as Mode[]).map((m) => (
              <button
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors
                  ${mode === m ? 'bg-primary text-white' : 'bg-white border border-black text-black'}`}
                key={m}
                onClick={() => setMode(m)}
                type="button"
              >
                {m === 'period' ? 'Период' : 'Единичные дни'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* calendar */}
      <div className="w-full mb-6 justify-items-center" suppressHydrationWarning>
        {currentTemplateId && (
          <Calendar
            className="calendar-range-fix [&_.rdp-day_button]:p-3"
            classNames={{
              range_middle: 'rounded-none !bg-transparent',
            }}
            disablePastDates={false}
            mode={mode === 'period' ? 'range' : 'multiple'}
            month={currentMonth}
            onChange={handleDateChange}
            onMonthChange={setCurrentMonth}
            value={mode === 'period' ? selectedRange : selectedDates}
          />
        )}
      </div>

      {/* selected */}
      <div className="flex flex-col items-center px-4 mb-4">
        <div className="w-full max-w-maximum text-center">
          <Typography className="mb-2" weight="light">
            Выбранный период:
            <br />
          </Typography>
          <Typography className="text-primary text-[16px]" weight="semibold">
            {selectedPeriodText}
          </Typography>
        </div>
      </div>

      {/* warning */}
      <div className="flex flex-col items-center px-4 mb-24">
        <div className="w-full max-w-maximum">
          <Typography className="text-destructive text-[12px] leading-relaxed">
            * В дни, отмеченные красным цветом установка шаблона недоступна. Даже если вы выбрали
            эти дни, то на них не будет установлен шаблон!
          </Typography>
        </div>
      </div>

      {/* install - fixed button at bottom */}
      <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col items-center px-[25px] py-4 bg-background">
        <div className="w-full max-w-maximum mx-auto">
          <Button
            className="w-full"
            disabled={isInstalling}
            onClick={() => void handleInstall()}
            size="default"
            variant="confirm"
          >
            {isInstalling ? 'Установка…' : 'Установить'}
          </Button>
        </div>
      </div>

      {/* drawer — общий TemplateFormDrawerContent с полем «Инструкторы» */}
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
                instructors,
                onSelectionChange: setSelectedInstructorIds,
                selectedInstructorIds,
              }}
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

      {/* Success Modal — общий лейаут дровера (DrawerLayout + DrawerFooter) для отступа снизу */}
      {mounted && isSuccessModalOpen && (
        <Drawer direction="bottom" onOpenChange={setIsSuccessModalOpen} open={isSuccessModalOpen}>
          <DrawerContent
            className="max-h-[85vh] md:max-w-maximum md:mx-auto rounded-t-2xl overflow-hidden"
            shouldDisplayCloser={false}
          >
            <DrawerTitle className="sr-only">Шаблон успешно применен</DrawerTitle>
            <DrawerLayout>
              <div className="flex flex-col gap-6 pt-6">
                <Typography className="text-center" variant="h3" weight="semibold">
                  Шаблон успешно применен!
                </Typography>

                <Typography className="text-center leading-relaxed" weight="light">
                  Шаблон был применен на {appliedDatesText}. Определенные даты не вошли в этот
                  список.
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

                <button
                  className="text-center text-primary hover:opacity-70 active:opacity-50 transition-opacity"
                  onClick={() => setIsSuccessModalOpen(false)}
                  type="button"
                >
                  <Typography className="text-primary" weight="light">
                    Хотите внести дополнительные изменения?
                  </Typography>
                </button>
              </div>

              <DrawerFooter>
                <Button
                  className="w-full"
                  onClick={handleEditSchedule}
                  size="default"
                  variant="confirm"
                >
                  Редактировать расписание
                </Button>
              </DrawerFooter>
            </DrawerLayout>
          </DrawerContent>
        </Drawer>
      )}

      {/* Модальное окно с инструкцией */}
      <ScheduleInstructionModal
        onOpenChange={setIsInstructionModalOpen}
        open={isInstructionModalOpen}
      />
    </div>
  );
}
