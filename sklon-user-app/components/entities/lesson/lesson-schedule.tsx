import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared/lib/utils";

export type ScheduleSlotStatus =
  | "available"
  | "booked"
  | "reserved"
  | "unavailable";

export interface ScheduleSlot {
  id: string;
  start: string;
  end?: string;
  status: ScheduleSlotStatus;
  label?: string;
  span?: number;
  meta?: Record<string, unknown>;
}

export interface ScheduleDay {
  id: string;
  label: string;
  subLabel?: string;
  slots: Array<ScheduleSlot | null | undefined>;
}

export interface ScheduleLegendItem {
  status: ScheduleSlotStatus;
  label: string;
  indicatorClassName?: string;
}

export interface ScheduleSlotClickPayload {
  day: ScheduleDay;
  slot: ScheduleSlot;
  dayIndex: number;
  slotIndex: number;
  timeLabel: string;
}

export interface LessonScheduleProps
  extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  days: ScheduleDay[];
  timeLabels: string[];
  legendItems?: ScheduleLegendItem[];
  onSlotClick?: (payload: ScheduleSlotClickPayload) => void;
  onPrev?: () => void;
  onNext?: () => void;
  footerActions?: React.ReactNode;
}

const statusClasses: Record<ScheduleSlotStatus, string> = {
  available:
    "bg-emerald-400/90 text-emerald-950 hover:bg-emerald-400 focus-visible:ring-emerald-400/60",
  booked:
    "bg-sky-500 text-white hover:bg-sky-600 focus-visible:ring-sky-500/60",
  reserved:
    "bg-orange-400 text-white hover:bg-orange-500 focus-visible:ring-orange-400/60",
  unavailable:
    "bg-slate-200 text-slate-500 hover:bg-slate-300 focus-visible:ring-slate-300",
};

const statusLabels: Record<ScheduleSlotStatus, string> = {
  available: "Свободный слот",
  booked: "Забронированный вами слот",
  reserved: "Слот ученика",
  unavailable: "Недоступный слот",
};

const legendIndicatorClasses: Record<ScheduleSlotStatus, string> = {
  available: "bg-emerald-400",
  booked: "bg-sky-500",
  reserved: "bg-orange-400",
  unavailable: "bg-slate-300",
};

const defaultLegend: ScheduleLegendItem[] = [
  { status: "available", label: "Свободный слот" },
  { status: "booked", label: "Забронированный вами слот" },
  { status: "reserved", label: "Слот ученика" },
  { status: "unavailable", label: "Недоступный слот" },
];

export const LessonSchedule = React.forwardRef<
  HTMLDivElement,
  LessonScheduleProps
>(
  (
    {
      title = "Расписание",
      days,
      timeLabels,
      legendItems,
      onSlotClick,
      onPrev,
      onNext,
      footerActions,
      className,
      ...props
    },
    ref,
  ) => {
    const columnCount = Math.max(days.length, 1);

    const resolvedLegend = legendItems?.length ? legendItems : defaultLegend;

    const handleSlotClick = React.useCallback(
      (
        context: Omit<ScheduleSlotClickPayload, "slot"> & {
          slot: ScheduleSlot | undefined;
        },
      ) => {
        if (!onSlotClick) {
          return;
        }

        const { slot, ...rest } = context;
        const resolvedSlot: ScheduleSlot =
          slot ??
          ({
            id: `${rest.day.id}-${rest.slotIndex}`,
            start: rest.timeLabel,
            status: "unavailable",
          } satisfies ScheduleSlot);

        onSlotClick({
          ...rest,
          slot: resolvedSlot,
        });
      },
      [onSlotClick],
    );

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col gap-6 rounded-3xl bg-white p-4 shadow-lg ring-1 ring-slate-100 sm:p-6 lg:p-8",
          className,
        )}
        {...props}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-4 sm:flex-1">
            <span aria-hidden className="h-6 w-6" />

            <h2 className="flex-1 text-center text-xl font-semibold text-slate-900 sm:text-2xl">
              {title}
            </h2>

            <div className="flex items-center justify-end gap-2">
              {onPrev ? (
                <button
                  type="button"
                  onClick={onPrev}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/10 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  aria-label="Предыдущая неделя"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : null}
              {onNext ? (
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/10 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  aria-label="Следующая неделя"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="-mx-2 overflow-x-auto px-2 sm:-mx-4 sm:px-4">
          <div
            className="inline-grid min-w-full gap-3"
            style={{
              gridAutoRows: "minmax(3rem, auto)",
              gridTemplateColumns: `auto repeat(${columnCount}, minmax(140px, 1fr))`,
            }}
          >
            <div className="h-full" />
            {days.map((day) => (
              <div
                key={day.id}
                className="flex flex-col items-center gap-1 rounded-2xl bg-slate-50 py-3 text-center"
              >
                <span className="text-base font-semibold text-slate-900 sm:text-lg">
                  {day.label}
                </span>
                {day.subLabel ? (
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500 sm:text-sm">
                    {day.subLabel}
                  </span>
                ) : null}
              </div>
            ))}

            {(() => {
              const skipCounters = Array.from({ length: columnCount }, () => 0);

              return timeLabels.map((timeLabel, slotIndex) => (
                <React.Fragment key={`${timeLabel}-${slotIndex}`}>
                  <div className="flex min-h-[3rem] items-center justify-end pr-3 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:min-h-[3.5rem] sm:text-sm">
                    {timeLabel}
                  </div>

                  {days.map((day, dayIndex) => {
                    const skip = skipCounters[dayIndex];

                    if (skip > 0) {
                      skipCounters[dayIndex] = skip - 1;
                      return (
                        <React.Fragment
                          key={`${day.id}-${slotIndex}-placeholder`}
                        />
                      );
                    }

                    const slot = day.slots[slotIndex] ?? undefined;
                    const span = Math.max(slot?.span ?? 1, 1);
                    const availableSpan = Math.min(
                      span,
                      Math.max(timeLabels.length - slotIndex, 1),
                    );
                    if (availableSpan > 1) {
                      skipCounters[dayIndex] = availableSpan - 1;
                    }
                    const slotId = slot?.id ?? `${day.id}-${slotIndex}`;
                    const resolvedStatus = slot?.status ?? "unavailable";
                    const visualLabel = slot?.label;
                    const ariaLabel = `${day.label}${
                      day.subLabel ? ` ${day.subLabel}` : ""
                    }, ${timeLabel}${
                      slot?.end ? ` – ${slot.end}` : ""
                    }, ${statusLabels[resolvedStatus]}`;

                    return (
                      <button
                        key={slotId}
                        type="button"
                        data-status={resolvedStatus}
                        className={cn(
                          "flex min-h-[3rem] w-full min-w-[96px] items-center justify-center rounded-2xl border border-transparent px-2 text-xs font-semibold uppercase tracking-wide text-white shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:min-h-[3.5rem] sm:min-w-[120px] sm:text-sm",
                          onSlotClick ? "cursor-pointer" : "cursor-default",
                          statusClasses[resolvedStatus],
                        )}
                        onClick={() =>
                          handleSlotClick({
                            day,
                            dayIndex,
                            slot: slot ?? undefined,
                            slotIndex,
                            timeLabel,
                          })
                        }
                        aria-label={ariaLabel}
                        style={
                          availableSpan > 1
                            ? ({
                                gridRow: `span ${availableSpan}`,
                              } as React.CSSProperties)
                            : undefined
                        }
                      >
                        {visualLabel ?? ""}
                      </button>
                    );
                  })}
                </React.Fragment>
              ));
            })()}
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-3">
            {resolvedLegend.map((item) => (
              <div
                key={item.status}
                className="flex items-center gap-2 text-sm text-slate-500"
              >
                <span
                  className={cn(
                    "h-3 w-3 rounded-full",
                    item.indicatorClassName ??
                      legendIndicatorClasses[item.status],
                  )}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {footerActions ? (
            <Slot className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              {footerActions}
            </Slot>
          ) : null}
        </div>
      </div>
    );
  },
);

LessonSchedule.displayName = "LessonSchedule";
