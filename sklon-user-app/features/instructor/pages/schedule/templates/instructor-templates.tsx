'use client';

import { FileEdit, Info, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { createPortal } from 'react-dom';

import {
  Button,
  Drawer,
  DrawerContent,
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

import { timeLabels15min } from '../mock';
import { ScheduleInstructionModal } from '../schedule-instruction-modal';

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

export function InstructorTemplates(): React.JSX.Element {
  const router = useRouter();

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = React.useState(false);
  const [templateName, setTemplateName] = React.useState('');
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
    setTemplateName(template.name);
    setPeriods([{ date: '18.01.2026', endTime: '11:00', id: '1', startTime: '09:00' }]);
    setEditingId(template.id);
    setIsCreatingNew(false);
  };

  const handleAddTemplate = React.useCallback(() => {
    setTemplateName('');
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

  return (
    <div className="flex min-h-screen flex-col bg-background pb-32">
      {/* header */}
      <div className="flex items-center justify-center px-4 pt-4 pb-6">
        <div className="w-full max-w-[400px] flex items-center gap-4">
          <BackLink />
          <Typography className="flex-1 text-center" color="primary" variant="h2" weight="medium">
            Шаблоны
          </Typography>
          <button
            aria-label="Информация о шаблонах"
            className="flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
            onClick={handleInfoClick}
            type="button"
          >
            <Info className="size-5" />
          </button>
        </div>
      </div>

      {/* content - по центру */}
      <div className="flex flex-1 flex-col items-center px-4">
        <div className="w-full max-w-[400px] flex flex-col gap-3">
          {/* list */}
          {templates.map((t) => (
            <div
              className={`flex items-center justify-between rounded-xl px-4 py-4 cursor-pointer transition
                ${selectedId === t.id ? 'bg-orange text-white' : 'bg-white border border-secondary'}`}
              key={t.id}
              onClick={() => setSelectedId(t.id)}
            >
              <Typography weight="medium">{t.name}</Typography>

              <button
                className={`size-8 flex items-center justify-center rounded-md
                  ${selectedId === t.id ? 'text-white' : 'text-black'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  openEdit(t);
                }}
              >
                <FileEdit className="size-5" />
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

      {/* continue button - в самом низу fixed */}
      <div className="fixed bottom-0 left-0 right-0 flex items-center justify-center px-[25px] pb-8 bg-background pt-4">
        <div className="w-full max-w-md px-[29px]">
          <Button
            className="bg-orange text-white hover:bg-orange/90 disabled:opacity-30 w-full"
            disabled={!selectedId}
            onClick={() =>
              selectedId && router.push(`/instructor/schedule/templates/${selectedId}/install`)
            }
            size="default"
            variant="custom"
          >
            {selectedId ? 'Продолжить' : 'Выберите шаблон'}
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
            <DrawerContent className="max-h-[85vh] md:max-w-md md:mx-auto rounded-t-2xl px-5 overflow-y-auto">
              <div className="flex items-center justify-center mb-6 shrink-0 relative">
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
                          <SelectTrigger className="w-[140px] h-8 text-[13px]">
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
                        className="w-auto px-8"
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
              <div className="flex justify-center mt-6 pb-4">
                <Button
                  className="bg-orange text-white hover:bg-orange/90 w-full"
                  onClick={handleSave}
                  size="default"
                  variant="custom"
                >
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
