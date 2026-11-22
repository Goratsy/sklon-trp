'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { HeatScheduleDay } from '@/entities/common/heatSchedule/helpers/schedule.types';
import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

import { HeatScheduleGrid, HeatScheduleLegend } from '@/entities/common/heatSchedule';
import { OpenSlotsModal } from '@/features/instructor/pages/schedule/open-slots-modal';
import { Button } from '@/shared/ui';

import { heatMapDays, timeLabels15min } from './mock';

interface ScheduleProps {
  onEditModeChange?: (isEditMode: boolean) => void;
}

// Конвертер HeatScheduleDay в ScheduleDay для модала
const convertHeatScheduleToSchedule = (heatDays: HeatScheduleDay[]): ScheduleDay[] => {
  return heatDays.map((heatDay) => ({
    id: heatDay.id,
    label: heatDay.label,
    slots: heatDay.slots.map((slot) => {
      if (!slot) return null;
      // Конвертируем heatmap статусы в обычные статусы для модала
      // Для модала нужны booked слоты
      let status: 'available' | 'booked' | 'reserved' | 'unavailable' = 'available';
      if (slot.status === 'unavailable') {
        status = 'unavailable';
      } else if (slot.status === 'heat-more-80' || slot.status === 'heat-60-80') {
        status = 'booked';
      }
      return {
        id: slot.id,
        span: slot.span || 1,
        start: slot.start,
        status,
      };
    }),
    subLabel: heatDay.subLabel,
  }));
};

function Schedule({ onEditModeChange }: ScheduleProps) {
  const router = useRouter();
  // const [days, setDays] = React.useState<HeatScheduleDay[]>(() => structuredClone(heatMapDays));
  const days = React.useState<HeatScheduleDay[]>(() => structuredClone(heatMapDays))[0];
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isOpenSlotsModalOpen, setIsOpenSlotsModalOpen] = React.useState(false);
  const [slotsModalMode, setSlotsModalMode] = React.useState<'open' | 'close'>('open');

  const columnCount = days.length;

  // Конвертируем для модала
  const scheduleDays = React.useMemo(() => convertHeatScheduleToSchedule(days), [days]);

  // Для админа модалка должна начинаться пустой - не используем selectedSlots из booked слотов
  // Пользователь сам добавит периоды через кнопку "Добавить период"
  const selectedSlots: Array<{ day: ScheduleDay; slotIndex: number; timeLabel: string }> = [];

  const handleEditSchedule = React.useCallback(() => {
    setIsEditMode(true);
    if (onEditModeChange) {
      onEditModeChange(true);
    }
  }, [onEditModeChange]);

  const handleTemplates = React.useCallback(() => {
    router.push('/admin/schedule/templates');
  }, [router]);

  const handleCloseSlots = React.useCallback(() => {
    setSlotsModalMode('close');
    setIsOpenSlotsModalOpen(true);
  }, []);

  const handleOpenSlots = React.useCallback(() => {
    setSlotsModalMode('open');
    setIsOpenSlotsModalOpen(true);
  }, []);

  return (
    <>
      <div className="pl-2.5 pb-72 max-h-[calc(100vh-300px)] overflow-y-auto">
        <HeatScheduleGrid columnCount={columnCount} days={days} timeLabels={timeLabels15min} />
      </div>

      <HeatScheduleLegend>
        {isEditMode ? (
          <div className="grid grid-cols-2 gap-2.5 w-full">
            <Button className="font-medium w-full" onClick={handleCloseSlots} variant="ghost">
              Закрыть слоты
            </Button>
            <Button className="font-medium w-full" onClick={handleOpenSlots} variant="confirm">
              Открыть слоты
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 w-full">
            <Button className="font-medium w-full" onClick={handleEditSchedule} variant="confirm">
              Редактировать
            </Button>
            <Button className="font-medium w-full" onClick={handleTemplates} variant="confirm">
              Шаблоны
            </Button>
          </div>
        )}
      </HeatScheduleLegend>

      {isEditMode && (
        <OpenSlotsModal
          days={scheduleDays}
          mode={slotsModalMode}
          onOpenChange={(open) => {
            setIsOpenSlotsModalOpen(open);
            if (!open) {
              setIsEditMode(false);
              if (onEditModeChange) {
                onEditModeChange(false);
              }
            }
          }}
          onSlotsUpdated={() => {
            // TODO: Перезагрузить расписание после обновления слотов
          }}
          open={isOpenSlotsModalOpen}
          selectedSlots={selectedSlots}
          showInstructorSelect={true}
          timeLabels={timeLabels15min}
        />
      )}
    </>
  );
}

export { Schedule };
