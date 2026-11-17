import { cn } from '@/shared/lib/utils';

import { defaultLegend as legends } from '../helpers/schedule.constants';
import { legendIndicatorClasses } from '../helpers/schedule.helpers';

interface ScheduleLegendProps {
  children?: React.ReactNode;
  className?: string;
  childrenClassName?: string;
}

/**
 * Компонент легенды расписания
 * @param props - Свойства компонента
 * @returns JSX элемент легенды
 */
export function ScheduleLegend({ children, childrenClassName, className }: ScheduleLegendProps) {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-1/2 -translate-x-1/2 w-full rounded-t-[30px] shadow-md bg-white pt-2.5 p-5 flex flex-col gap-2.5 max-w-maximum',
        className,
      )}
    >
      <div className="grid grid-cols-2 gap-y-3.5 gap-x-[5%] px-1.5">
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
      <div className={cn('flex flex-col gap-2.5 w-full', childrenClassName)}>{children}</div>
    </div>
  );
}
