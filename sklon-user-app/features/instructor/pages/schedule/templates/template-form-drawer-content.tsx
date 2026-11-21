'use client';

import { Plus, X } from 'lucide-react';
import * as React from 'react';

import {
  Button,
  DrawerContent,
  DrawerTitle,
  Input,
  InstructorSelect,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

import { timeLabels15min } from '../mock';

export interface TemplateFormPeriod {
  id: string;
  startTime: string;
  endTime: string;
}

export interface TemplateFormInstructorOption {
  id: string;
  name: string;
}

interface TemplateFormDrawerContentProps {
  isCreatingNew: boolean;
  onAddPeriod: () => void;
  onCloseClick: () => void;
  onPeriodChange: (periodId: string, field: keyof TemplateFormPeriod, value: string) => void;
  onRemovePeriod: (periodId: string) => void;
  onSave: () => void;
  onTemplateNameChange: (value: string) => void;
  periods: TemplateFormPeriod[];
  templateName: string;
  /** Только для роли админа: блок выбора инструкторов */
  instructorSelect?: {
    instructors: TemplateFormInstructorOption[];
    onSelectionChange: (ids: string[]) => void;
    selectedInstructorIds: string[];
  };
  isSaving?: boolean;
  saveError?: string | null;
}

/**
 * Общее содержимое дровера создания/редактирования шаблона.
 * Используется и у инструктора, и у админа (у админа дополнительно показывается блок «Инструкторы»).
 */
export function TemplateFormDrawerContent({
  instructorSelect,
  isCreatingNew,
  isSaving = false,
  onAddPeriod,
  onCloseClick,
  onPeriodChange,
  onRemovePeriod,
  onSave,
  onTemplateNameChange,
  periods,
  saveError,
  templateName,
}: TemplateFormDrawerContentProps): React.JSX.Element {
  return (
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
          onClick={onCloseClick}
          type="button"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <Label>Название</Label>
          <Input
            onChange={(e) => onTemplateNameChange(e.target.value)}
            placeholder="Введите название шаблона"
            value={templateName}
          />
        </div>

        {instructorSelect && (
          <div className="flex items-center justify-between">
            <Label className="text-[14px] font-normal">Инструкторы</Label>
            <InstructorSelect
              instructors={instructorSelect.instructors}
              onSelectionChange={instructorSelect.onSelectionChange}
              selectedInstructorIds={instructorSelect.selectedInstructorIds}
            />
          </div>
        )}

        {periods.map((p) => (
          <div className="flex flex-col gap-4 border-b border-secondary pb-4" key={p.id}>
            {(['startTime', 'endTime'] as const).map((field) => (
              <div className="flex justify-between items-center" key={field}>
                <Label>
                  {field === 'startTime'
                    ? 'Начало промежутка'
                    : 'Конец промежутка'}
                </Label>

                <Select
                  onValueChange={(value) => onPeriodChange(p.id, field, value)}
                  value={p[field]}
                >
                  <SelectTrigger className="h-8 text-[13px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeLabels15min.map((t) => (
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
                onClick={() => onRemovePeriod(p.id)}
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
            onClick={onAddPeriod}
            size="md"
            variant="custom"
          >
            <span>Добавить период</span>
            <Plus className="size-5 ml-1" />
          </Button>
        </div>
      </div>

      {saveError && (
        <Typography className="mt-2 text-center text-destructive text-sm">
          {saveError}
        </Typography>
      )}

      <div className="flex flex-col gap-2 mt-6 pb-8 px-[25px] max-w-maximum mx-auto w-full">
        <Button
          className="w-full"
          disabled={isSaving}
          onClick={onSave}
          size="default"
          variant="orange"
        >
          {isSaving ? 'Сохранение…' : 'Сохранить'}
        </Button>
      </div>
    </DrawerContent>
  );
}
