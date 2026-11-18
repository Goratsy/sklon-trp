import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { Button } from '@/shared/ui';

import { DrawerVenue } from './components/drawerVenue';
import { handleScheduleSlotClick, mockDays, timeLabels15min } from './mock';

function Schedule() {
  const columnCount = mockDays.length;

  return (
    <div className="pl-2.5 pb-32">
      <ScheduleGrid
        columnCount={columnCount}
        days={mockDays}
        onSlotClick={handleScheduleSlotClick}
        timeLabels={timeLabels15min}
      />

      <ScheduleLegend>
        <Button variant="ghost">Очистить</Button>
        <DrawerVenue />
      </ScheduleLegend>
    </div>
  );
}

export { Schedule };
