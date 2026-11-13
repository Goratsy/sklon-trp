import { cn } from "@/shared/lib/utils";

import type { ScheduleLegendItem } from "../types";

import { legendIndicatorClasses } from "../helpers";

interface ScheduleLegendProps {
  items: ScheduleLegendItem[];
}

/**
 * Компонент легенды расписания
 * @param props - Свойства компонента
 * @returns JSX элемент легенды
 */
export function ScheduleLegend({ items }: ScheduleLegendProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => (
        <div
          className="flex items-center gap-2 text-sm text-slate-500"
          key={item.status}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-3 w-3 rounded-full",
              item.indicatorClassName ?? legendIndicatorClasses[item.status]
            )}
          />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
