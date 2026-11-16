import { cn } from '@/shared/lib/utils';

import { defaultLegend as legends } from '../helpers/schedule.constants';
import { legendIndicatorClasses } from '../helpers/schedule.helpers';

interface ScheduleLegendProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Компонент легенды расписания
 * @param props - Свойства компонента
 * @returns JSX элемент легенды
 */
export function ScheduleLegend({ children, className }: ScheduleLegendProps) {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 rounded-t-[30px] shadow-sm bg-white pt-2.5 flex flex-col gap-2.5',
        className,
      )}
    >
      <div className="w-full max-w-[400px] mx-auto px-5 pb-5">
        <div className="grid grid-cols-2 gap-y-3.5 gap-x-[5%] px-1.5 mb-2.5">
          {legends.map((legend) => (
            <div
              className="flex items-center gap-2 text-[10px] text-secondary-gray-light"
              key={legend.status}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-[18px] rounded-[3px] shrink-0',
                  legend.indicatorClassName ?? legendIndicatorClasses[legend.status],
                )}
              />
              -<span> {legend.label}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2.5">{children}</div>
      </div>
    </div>
  );
}
