'use client';

import { FilePen, Info, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { createPortal } from 'react-dom';

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  InstructorSelect,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { timeLabels15min } from '@/features/instructor/pages/schedule/mock';
import { ScheduleInstructionModal } from '@/features/instructor/pages/schedule/schedule-instruction-modal';

interface Template {
  id: string;
  name: string;
}

interface Period {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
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

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = React.useState(false);
  const [templateName, setTemplateName] = React.useState('');
  const [selectedInstructorIds, setSelectedInstructorIds] = React.useState<string[]>([]);
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [mounted, setMounted] = React.useState(false);
  const [isInstructionModalOpen, setIsInstructionModalOpen] = React.useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);

  // Получаем сегодняшнюю дату в формате DD.MM.YYYY
  const getTodayDate = React.useCallback(() => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${day}.${month}.${year}`;
  }, []);

  // Генерируем список дат на ближайшие 60 дней в формате DD.MM.YYYY
  const generateDateOptions = React.useCallback(() => {
    const dates: string[] = [];
    const today = new Date();
    for (let i = 0; i < 60; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      dates.push(`${day}.${month}.${year}`);
    }
    return dates;
  }, []);

  const dateOptions = React.useMemo(() => generateDateOptions(), [generateDateOptions]);

  React.useEffect(() => setMounted(true), []);

  const handleInfoClick = React.useCallback(() => {
    setIsInstructionModalOpen(true);
  }, []);

  const templates: Template[] = [
    { id: '1', name: 'Высокий сезон' },
    { id: '2', name: 'Полный день' },
  ];

  const openEdit = (template: Template) => {
    // Закрываем модалку подтверждения, если она была открыта
    setIsConfirmDialogOpen(false);
    setTemplateName(template.name);
    setSelectedInstructorIds([]);
    setPeriods([{ date: '18.01.2026', endTime: '11:00', id: '1', startTime: '09:00' }]);
    setEditingId(template.id);
    setIsCreatingNew(false);
  };

  const handleAddTemplate = React.useCallback(() => {
    // Закрываем модалку подтверждения, если она была открыта
    setIsConfirmDialogOpen(false);
    setTemplateName('');
    setSelectedInstructorIds([]);
    setPeriods([{ date: getTodayDate(), endTime: '11:00', id: '1', startTime: '09:00' }]);
    setIsCreatingNew(true);
    setEditingId('new');
  }, [getTodayDate]);

  const handleAddPeriod = React.useCallback(() => {
    setPeriods((prev) => [
      ...prev,
      {
        date: getTodayDate(),
        endTime: '11:00',
        id: String(Date.now()),
        startTime: '09:00',
      },
    ]);
  }, [getTodayDate]);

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

              <button
                className="size-8 flex items-center justify-center rounded-md text-black shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  openEdit(t);
                }}
              >
                <FilePen className="size-5" />
              </button>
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
            <DrawerContent className="max-h-[85vh] md:max-w-maximum md:mx-auto rounded-t-2xl px-5 overflow-y-auto">
              <DrawerTitle className="sr-only">
                {isCreatingNew ? 'Создание шаблона' : 'Редактирование шаблона'}
              </DrawerTitle>
              <div className="flex items-center justify-center mb-6 shrink-0 relative pt-6">
                <Typography className="text-center" variant="h3">
                  {isCreatingNew ? 'Создание шаблона' : 'Редактирование шаблона'}
                </Typography>
                <button
                  className="absolute right-0 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
                  onClick={handleCloseClick}
                  type="button"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <Label>Название</Label>
                  <Input
                    onChange={(e) => setTemplateName(e.target.value)}
                    placeholder="Введите название шаблона"
                    value={templateName}
                  />
                </div>

                {/* Поле выбора инструкторов */}
                <div className="flex items-center justify-between">
                  <Label className="text-[14px] font-normal">Инструкторы</Label>
                  <InstructorSelect
                    instructors={mockInstructors}
                    selectedInstructorIds={selectedInstructorIds}
                    onSelectionChange={setSelectedInstructorIds}
                  />
                </div>

                {periods.map((p) => (
                  <div className="flex flex-col gap-4 border-b border-secondary pb-4" key={p.id}>
                    {['date', 'startTime', 'endTime'].map((field) => (
                      <div className="flex justify-between items-center" key={field}>
                        <Label>
                          {field === 'date'
                            ? 'Дата'
                            : field === 'startTime'
                              ? 'Начало промежутка'
                              : 'Конец промежутка'}
                        </Label>

                        <Select
                          onValueChange={(value) =>
                            handlePeriodChange(p.id, field as keyof Period, value)
                          }
                          value={(p as unknown as Record<string, string>)[field]}
                        >
                          <SelectTrigger className="h-8 text-[13px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {field === 'date'
                              ? dateOptions.map((date) => (
                                  <SelectItem key={date} value={date}>
                                    {date}
                                  </SelectItem>
                                ))
                              : timeLabels15min.map((t) => (
                                  <SelectItem key={t} value={t}>
                                    {t}
                                  </SelectItem>
                                ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}

                    <div className="pt-2 flex justify-center">
                      <Button
                        className="w-auto px-8 rounded-md"
                        onClick={() => handleRemovePeriod(p.id)}
                        size="md"
                        variant="delete"
                      >
                        Удалить
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="flex justify-center">
                  <Button
                    className="bg-button-blue text-white hover:opacity-90 w-auto"
                    onClick={handleAddPeriod}
                    size="md"
                    variant="custom"
                  >
                    <span>Добавить период</span>
                    <Plus className="size-5 ml-1" />
                  </Button>
                </div>
              </div>

              {/* Кнопка Сохранить */}
              <div className="flex justify-center mt-6 pb-4 px-[25px] max-w-maximum mx-auto w-full">
                <Button className="w-full" onClick={handleSave} size="default" variant="orange">
                  Сохранить
                </Button>
              </div>
            </DrawerContent>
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
    </div>
  );
}
