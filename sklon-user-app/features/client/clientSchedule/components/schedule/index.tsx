import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { Button } from '@/shared/ui';

import { DrawerVenue } from './components/drawerVenue';
import { handleScheduleSlotClick, mockDays, timeLabels15min } from './mock';

function Schedule() {
  const columnCount = mockDays.length;

  return (
    <div className="pl-2.5 h-full">
      <ScheduleGrid
        className="h-full"
        columnCount={columnCount}
        days={mockDays}
        onSlotClick={handleScheduleSlotClick}
        timeLabels={timeLabels15min}
      />

      <ScheduleLegend childrenClassName="grid grid-cols-2 gap-2.5">
        <Button variant="ghost">Очистить</Button>
        <DrawerVenue />
      </ScheduleLegend>
    </div>
  );
}

export { Schedule };
