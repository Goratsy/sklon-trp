'use client';

import type { DateRange } from 'react-day-picker';

import { Info, Plus, SquarePen } from 'lucide-react';
import * as React from 'react';

import { Button, Calendar, InstructorSelect, Label, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';
import '@/features/instructor/pages/schedule/calendar.css';

import './template-calendar.css';

export type TemplateInstallMode = 'period' | 'single';

export interface TemplateInstallTemplate {
  id: string;
  name: string;
}

export interface TemplateInstallPageViewInstructorSelect {
  instructors: Array<{ id: string; name: string }>;
  onSelectionChange: (ids: string[]) => void;
  selectedInstructorIds: string[];
}

export interface TemplateInstallPageViewProps {
  backLinkHref: string;
  calendarKey?: string;
  currentMonth: Date;
  currentTemplateId: string;
  dayKeys?: string[];
  instructorSelect?: TemplateInstallPageViewInstructorSelect;
  installSection: React.ReactNode;
  isLoadingTemplates?: boolean;
  isSwitchingTemplate?: boolean;
  mode: TemplateInstallMode;
  onDateChange: (dates: Date | Date[] | DateRange | undefined) => void;
  onModeChange: (mode: TemplateInstallMode) => void;
  onMonthChange: (month: Date) => void;
  onTemplateChange: (templateId: string) => void;
  selectedDates: Date[];
  selectedPeriodText: string;
  selectedRange: DateRange | undefined;
  showInstructorSelect?: boolean;
  templates: TemplateInstallTemplate[];
  onAddTemplate?: () => void;
  onEditTemplate?: (template: TemplateInstallTemplate) => void;
  onInfoClick?: () => void;
}

/**
 * Общий визуальный компонент страницы установки шаблона (календарь + список шаблонов).
 * Используется и у инструктора, и у админа. Различия: backLinkHref, showInstructorSelect,
 * источники данных и API — задаются снаружи через пропсы.
 */
export function TemplateInstallPageView({
  backLinkHref,
  calendarKey,
  currentMonth,
  currentTemplateId,
  dayKeys = [],
  installSection,
  instructorSelect,
  isLoadingTemplates = false,
  isSwitchingTemplate = false,
  mode,
  onAddTemplate,
  onDateChange,
  onEditTemplate,
  onInfoClick,
  onModeChange,
  onMonthChange,
  onTemplateChange,
  selectedDates,
  selectedPeriodText,
  selectedRange,
  showInstructorSelect = false,
  templates,
}: TemplateInstallPageViewProps): React.JSX.Element {
  const calendarWrapperClass =
    dayKeys.length > 0
      ? 'template-calendar-install flex w-full max-w-maximum mx-auto mb-6 flex-col items-center justify-center px-4'
      : 'flex w-full max-w-maximum mx-auto mb-6 flex-col items-center justify-center px-4';

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-maximum flex-col bg-background pb-24 pt-4">
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px]">
        <BackLink href={backLinkHref} />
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
          className="size-8 shrink-0 flex cursor-pointer items-center justify-center text-link duration-200 hover:opacity-70 active:opacity-50"
          onClick={onInfoClick}
          type="button"
        >
          <Info className="size-5" />
        </button>
      </div>

      {/* Список шаблонов */}
      <div className="mb-4 flex flex-col items-center px-4">
        <div className="flex w-full max-w-maximum flex-col gap-3">
          {isLoadingTemplates || isSwitchingTemplate ? (
            <div className="flex items-center justify-center py-8">
              <SpinnerLogo className="size-9" />
            </div>
          ) : (
            templates.map((template) => (
              <div
                className={`flex h-[47px] items-center justify-between rounded-xl px-4 transition-colors
                  ${currentTemplateId === template.id ? 'bg-orange' : 'border border-secondary bg-white'}`}
                key={template.id}
              >
                <button
                  className="flex h-full flex-1 items-center"
                  onClick={() => onTemplateChange(template.id)}
                  type="button"
                >
                  <Typography
                    className={
                      currentTemplateId === template.id ? 'text-white' : 'text-secondary-foreground'
                    }
                    weight="medium"
                  >
                    {template.name}
                  </Typography>
                </button>
                {onEditTemplate && (
                  <button
                    className="size-8 shrink-0 flex items-center justify-center rounded-md"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditTemplate(template);
                    }}
                    type="button"
                  >
                    <SquarePen
                      className={`size-5 ${currentTemplateId === template.id ? 'text-white' : 'text-black'}`}
                    />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
        {onAddTemplate && !isLoadingTemplates && !isSwitchingTemplate && (
          <div className="mt-6 flex justify-center">
            <Button
              className="w-auto justify-center bg-button-blue text-white hover:opacity-90"
              onClick={onAddTemplate}
              size="md"
              variant="custom"
            >
              <span>Добавить шаблон</span>
              <Plus className="ml-1 size-5" />
            </Button>
          </div>
        )}

        {showInstructorSelect && instructorSelect && (
          <div className="mt-6 flex w-full max-w-maximum items-center justify-between px-4">
            <Label className="text-[14px] font-normal">Инструкторы</Label>
            <InstructorSelect
              instructors={instructorSelect.instructors}
              onSelectionChange={instructorSelect.onSelectionChange}
              selectedInstructorIds={instructorSelect.selectedInstructorIds}
            />
          </div>
        )}
      </div>

      {/* Режим: Период / Единичные дни */}
      <div className="mx-auto mb-4 w-full max-w-maximum px-4">
        <div className="w-full">
          <div className="flex gap-2">
            {(['period', 'single'] as TemplateInstallMode[]).map((m) => (
              <button
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors
                  ${mode === m ? 'bg-primary text-white' : 'border border-black bg-white text-black'}`}
                key={m}
                onClick={() => onModeChange(m)}
                type="button"
              >
                {m === 'period' ? 'Период' : 'Единичные дни'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Календарь — единые стили как у админа */}
      <div className={calendarWrapperClass}>
        {isSwitchingTemplate ? (
          <div className="flex min-h-[200px] items-center justify-center py-8">
            <SpinnerLogo className="size-9" />
          </div>
        ) : (
          <>
            {dayKeys.length > 0 && (
              <style>{`
                ${dayKeys
                  .map(
                    (key) => `
            .template-calendar-install [data-day*='${key}'] .rdp-button:not([data-selected-single='true']):not([data-range-middle='true']):not([data-range-start='true']):not([data-range-end='true']) { color: var(--destructive) !important; }
            .template-calendar-install [data-day*='${key}'] .rdp-button[data-selected-single='true'],
            .template-calendar-install [data-day*='${key}'] .rdp-button[data-range-middle='true'],
            .template-calendar-install [data-day*='${key}'] .rdp-button[data-range-start='true'],
            .template-calendar-install [data-day*='${key}'] .rdp-button[data-range-end='true'] { color: #dc2626 !important; }
            `,
                  )
                  .join('')}
          `}</style>
            )}
            <Calendar
              className="calendar-range-fix [&_.rdp-day_button]:p-3"
              classNames={{
                range_middle: 'rounded-none !bg-transparent',
              }}
              disablePastDates
              key={calendarKey}
              mode={mode === 'period' ? 'range' : 'multiple'}
              month={currentMonth}
              onChange={onDateChange}
              onMonthChange={onMonthChange}
              value={mode === 'period' ? selectedRange : selectedDates}
            />
          </>
        )}
      </div>

      {/* Выбранный период */}
      <div className="mb-4 flex flex-col items-center px-4">
        <div className="w-full max-w-maximum text-center">
          <Typography className="mb-2" weight="light">
            Выбранный период:
            <br />
          </Typography>
          <Typography className="text-[16px] text-primary" weight="semibold">
            {selectedPeriodText}
          </Typography>
        </div>
      </div>

      {/* Блок установки (кнопка + опциональная ошибка) — рендерится снаружи */}
      {installSection}
    </div>
  );
}
