'use client';

import { Info, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { createPortal } from 'react-dom';

import { ScheduleInstructionModal } from '@/features/instructor/pages/schedule/schedule-instruction-modal';
import { TemplateFormDrawerContent } from '@/features/instructor/pages/schedule/templates';
import EditIcon from '@/public/reactSVG/Edit';
import { Button, Drawer, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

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

const defaultTemplates: Template[] = [
  { id: '1', items: [{ endTime: '11:00', startTime: '09:00' }], name: 'Высокий сезон' },
  { id: '2', items: [{ endTime: '11:00', startTime: '09:00' }], name: 'Полный день' },
];

function loadTemplatesFromStorage(): Template[] {
  if (globalThis.window === undefined) return defaultTemplates;
  try {
    const raw = localStorage.getItem(ADMIN_TEMPLATES_STORAGE_KEY);
    if (!raw) return defaultTemplates;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : defaultTemplates;
  } catch {
    return defaultTemplates;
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

export function AdminTemplates(): React.JSX.Element {
  const router = useRouter();

  // Инициализируем константой, чтобы сервер и клиент совпадали при гидрации; из localStorage — после монтирования
  const [templates, setTemplates] = React.useState<Template[]>(defaultTemplates);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = React.useState(false);
  const [templateName, setTemplateName] = React.useState('');
  const [selectedInstructorIds, setSelectedInstructorIds] = React.useState<string[]>([]);
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [mounted, setMounted] = React.useState(false);
  const [isInstructionModalOpen, setIsInstructionModalOpen] = React.useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = React.useState<string | null>(null);

  const formatTimeForSelect = React.useCallback((timeStr: string): string => {
    if (!timeStr) return '08:00';
    if (/^\d{2}:\d{2}$/.test(timeStr)) return timeStr;
    const match = timeStr.match(/^(\d{2}):(\d{2})/);
    if (match) return `${match[1]}:${match[2]}`;
    return '08:00';
  }, []);

  React.useEffect(() => setMounted(true), []);

  // После гидрации подставляем шаблоны из localStorage (избегаем hydration mismatch)
  React.useEffect(() => {
    setTemplates(loadTemplatesFromStorage());
  }, []);

  const isFirstTemplatesSyncRef = React.useRef(true);
  React.useEffect(() => {
    if (isFirstTemplatesSyncRef.current) {
      isFirstTemplatesSyncRef.current = false;
      return;
    }
    try {
      localStorage.setItem(ADMIN_TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    } catch {
      // ignore
    }
  }, [templates]);

  const handleInfoClick = React.useCallback(() => {
    setIsInstructionModalOpen(true);
  }, []);

  const openEdit = React.useCallback((template: Template) => {
    setIsConfirmDialogOpen(false);
    setSaveError(null);
    setTemplateName(template.name);
    setSelectedInstructorIds(template.selectedInstructorIds ?? []);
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
  }, [formatTimeForSelect]);

  const handleAddTemplate = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
    setSaveError(null);
    setTemplateName('');
    setSelectedInstructorIds([]);
    setPeriods([{ endTime: '11:00', id: String(Date.now()), startTime: '09:00' }]);
    setIsCreatingNew(true);
    setEditingId('new');
  }, []);

  const handleAddPeriod = React.useCallback(() => {
    setPeriods((prev) => [
      ...prev,
      { endTime: '11:00', id: String(Date.now()), startTime: '09:00' },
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
    setSaveError(null);
    const items = periods.map((p) => ({ endTime: p.endTime, startTime: p.startTime }));
    if (isCreatingNew) {
      setTemplates((prev) => [
        ...prev,
        { id: String(Date.now()), items, name: templateName.trim() },
      ]);
    } else if (editingId && editingId !== 'new') {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === editingId ? { ...t, items, name: templateName.trim() } : t,
        ),
      );
    }
    setEditingId(null);
    setIsCreatingNew(false);
    setTemplateName('');
    setPeriods([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- selectedInstructorIds used when building template object
  }, [templateName, periods, selectedInstructorIds, isCreatingNew, editingId]);

  const handleDeleteClick = React.useCallback((id: string) => {
    setDeleteConfirmId(id);
  }, []);

  const handleDeleteConfirm = React.useCallback(() => {
    if (!deleteConfirmId) return;
    setTemplates((prev) => prev.filter((t) => t.id !== deleteConfirmId));
    if (editingId === deleteConfirmId) {
      setEditingId(null);
      setIsCreatingNew(false);
    }
    setDeleteConfirmId(null);
  }, [deleteConfirmId, editingId]);

  const handleDeleteCancel = React.useCallback(() => {
    setDeleteConfirmId(null);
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

  return (
    <div className="flex min-h-screen flex-col bg-background pb-32 w-full max-w-maximum mx-auto">
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4">
        <BackLink href="/admin/schedule" />
        <Typography
          className="absolute left-1/2 -translate-x-1/2 text-center"
          color="primary"
          variant="h2"
          weight="medium"
        >
          Шаблоны
        </Typography>
        <button
          aria-label="Информация о шаблонах"
          className="flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
          onClick={handleInfoClick}
          type="button"
        >
          <Info className="size-5" />
        </button>
      </div>

      {/* content - по центру */}
      <div className="flex flex-1 flex-col items-center px-4">
        <div className="w-full max-w-maximum flex flex-col gap-3">
          {/* list */}
          {templates.map((t) => (
            <div
              className="flex items-center justify-between rounded-xl px-4 h-[47px] bg-white border border-secondary cursor-pointer transition hover:opacity-70"
              key={t.id}
              onClick={() => router.push(`/admin/schedule/templates/${t.id}/install`)}
            >
              <Typography weight="medium">{t.name}</Typography>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  aria-label="Редактировать"
                  className="size-8 flex items-center justify-center rounded-md text-black"
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(t);
                  }}
                  type="button"
                >
                  <EditIcon className="size-5" />
                </button>
                <button
                  aria-label="Удалить"
                  className="size-8 flex items-center justify-center rounded-md text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteClick(t.id);
                  }}
                  type="button"
                >
                  <Trash2 className="size-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* add button - по центру */}
        <div className="flex justify-center mt-6">
          <Button
            className="justify-center bg-button-blue text-white hover:opacity-90"
            onClick={handleAddTemplate}
            size="md"
            variant="custom"
          >
            <span>Добавить шаблон</span>
            <Plus className="size-5 ml-1" />
          </Button>
        </div>
      </div>

      {/* Модальное окно с инструкцией */}
      <ScheduleInstructionModal
        onOpenChange={setIsInstructionModalOpen}
        open={isInstructionModalOpen}
      />

      {/* drawer */}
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

      {/* Диалог подтверждения удаления */}
      {deleteConfirmId && mounted && (
        <>
          <style>{`
            [data-vaul-drawer-wrapper] [data-slot="drawer-overlay"] {
              pointer-events: none !important;
            }
          `}</style>
          {createPortal(
            <div
              className="fixed inset-0 z-[10001] flex items-center justify-center p-4"
              onClick={handleDeleteCancel}
              style={{ pointerEvents: 'auto' }}
            >
              <div className="absolute inset-0 bg-black/50" style={{ pointerEvents: 'auto' }} />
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
                  Удалить шаблон «{templates.find((t) => t.id === deleteConfirmId)?.name ?? ''}»?
                </Typography>
                <div className="-mx-6 -mb-6 mt-4 flex border-t border-secondary">
                  <button
                    className="flex-1 rounded-none border-r border-secondary bg-transparent py-2 text-center text-[14px] font-light text-destructive hover:opacity-70 active:opacity-50 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handleDeleteConfirm();
                    }}
                    type="button"
                  >
                    Удалить
                  </button>
                  <button
                    className="flex-1 rounded-none bg-transparent py-2 text-center text-[14px] font-light text-[#6aa6ff] hover:opacity-70 active:opacity-50 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handleDeleteCancel();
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
    </div>
  );
}
