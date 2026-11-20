import { HeatScheduleGrid, HeatScheduleLegend } from '@/entities/common/heatSchedule';
import { Button } from '@/shared/ui';

import { handleHeatMapSlotClick, heatMapDays, timeLabels15min } from './mock';

function Schedule() {
  const columnCount = heatMapDays.length;

  return (
    <>
      <HeatScheduleGrid
        className="pl-2.5 pb-4 h-full"
        columnCount={columnCount}
        days={heatMapDays}
        onSlotClick={handleHeatMapSlotClick}
        timeLabels={timeLabels15min}
      />

      <HeatScheduleLegend childrenClassName="flex-row" className="relative">
        <Button variant="confirm">Редактировать</Button>
        <Button variant="confirm">Шаблоны</Button>
      </HeatScheduleLegend>
    </>
  );
}

export { Schedule };
