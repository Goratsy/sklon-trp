'use client';

import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import * as React from 'react';
import { type DayButton, DayPicker, getDefaultClassNames } from 'react-day-picker';

import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui';

function Calendar({
  captionLayout = 'label',
  className,
  classNames,
  components,
  disableArrowPastMonth = true,
  formatters,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>['variant'];
  disableArrowPastMonth?: boolean;
}) {
  const defaultClassNames = getDefaultClassNames();

  const today = new Date();

  const startMonth = disableArrowPastMonth
    ? new Date(today.getFullYear(), today.getMonth(), 1)
    : undefined;

  return (
    <DayPicker
      captionLayout={captionLayout}
      className={cn(
        'bg-transparent group/calendar [--cell-size:--spacing(8.75)] font-light in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent',
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      classNames={{
        button_next: cn(
          'size-(--cell-size) aria-disabled:opacity-50 p-0 select-none',
          defaultClassNames.button_next,
        ),
        button_previous: cn(
          'size-(--cell-size) aria-disabled:opacity-50 p-0 select-none',
          defaultClassNames.button_previous,
        ),
        caption_label: cn(
          'select-none font-medium text-secondary-foreground',
          captionLayout === 'label'
            ? 'text-[14px]'
            : 'rounded-lg pl-2 pr-1 flex items-center gap-1 text-sm h-8 [&>svg]:text-muted-foreground [&>svg]:size-3.5',
          defaultClassNames.caption_label,
        ),
        day: cn(
          'relative w-full h-full text-center [&:last-child[data-selected=true]_button]:rounded-r-md group/day aspect-square select-none',
          props.showWeekNumber
            ? '[&:nth-child(2)[data-selected=true]_button]:rounded-l-lg'
            : '[&:first-child[data-selected=true]_button]:rounded-l-lg',
          defaultClassNames.day,
        ),
        disabled: cn('text-muted-foreground opacity-50', defaultClassNames.disabled),
        dropdown: cn('absolute bg-popover inset-0 opacity-0', defaultClassNames.dropdown),
        dropdown_root: cn('relative rounded-lg', defaultClassNames.dropdown_root),
        dropdowns: cn(
          'w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5',
          defaultClassNames.dropdowns,
        ),
        hidden: cn('invisible', defaultClassNames.hidden),
        month: cn('flex flex-col w-full gap-2', defaultClassNames.month),
        month_caption: cn(
          'flex items-center justify-center h-(--cell-size) w-full px-(--cell-size)',
          defaultClassNames.month_caption,
        ),
        months: cn('flex gap-2 flex-col md:flex-row relative', defaultClassNames.months),
        nav: cn(
          'flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between',
          defaultClassNames.nav,
        ),
        outside: cn('text-secondary aria-selected:text-secondary', defaultClassNames.outside),
        range_end: cn('rounded-r-lg bg-button-tertiary', defaultClassNames.range_end),
        range_middle: cn('rounded-none bg-button-tertiary', defaultClassNames.range_middle),
        range_start: cn('rounded-l-lg bg-button-tertiary', defaultClassNames.range_start),
        root: cn('w-fit', defaultClassNames.root),
        table: 'w-full',
        today: cn(
          `text-white data-[range-middle=true]:bg-transparent bg-none
          before:absolute before:size-(--cell-size) before:left-0 before:-z-10 before:top-0 before:rounded-lg before:border before:border-secondary`,
          defaultClassNames.today,
        ),
        week: cn('flex w-full mt-[11px]', defaultClassNames.week),
        week_number: cn(
          'text-[0.8rem] select-none text-muted-foreground',
          defaultClassNames.week_number,
        ),
        week_number_header: cn('select-none w-(--cell-size)', defaultClassNames.week_number_header),
        weekday: cn(
          'text-secondary rounded-lg flex-1 font-normal text-[0.8rem] select-none [&:last-child]:text-orange [&:nth-last-child(2)]:text-orange',
          defaultClassNames.weekday,
        ),
        weekdays: cn('flex', defaultClassNames.weekdays),
        ...classNames,
      }}
      components={{
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === 'left') {
            return <ChevronLeftIcon className={cn('size-4', className)} {...props} />;
          }

          if (orientation === 'right') {
            return <ChevronRightIcon className={cn('size-4', className)} {...props} />;
          }

          return <ChevronDownIcon className={cn('size-4', className)} {...props} />;
        },
        DayButton: CalendarDayButton,
        Root: ({ className, rootRef, ...props }) => {
          return <div className={cn(className)} data-slot="calendar" ref={rootRef} {...props} />;
        },
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          );
        },
        ...components,
      }}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString('default', { month: 'short' }),
        ...formatters,
      }}
      showOutsideDays={showOutsideDays}
      startMonth={startMonth}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      className={cn(
        `bg-transparent shadow-none data-[selected-single=true]:bg-button-tertiary data-[selected-single=true]:rounded-lg data-[selected-single=true]:text-white 
        data-[range-middle=true]:bg-button-tertiary-light data-[range-middle=true]:text-secondary-foreground
        data-[range-start=true]:bg-button-tertiary data-[range-start=true]:text-white
        data-[range-end=true]:bg-button-tertiary data-[range-end=true]:text-white
        flex aspect-square size-auto w-full 
        min-w-(--cell-size) flex-col gap-1 leading-none font-light 
        group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 
        data-[range-end=true]:rounded-lg 
        data-[range-end=true]:rounded-r-lg data-[range-middle=true]:rounded-none 
        data-[range-start=true]:rounded-lg data-[range-start=true]:rounded-l-lg 

        [&>span]:text-xs [&>span]:opacity-70`,
        defaultClassNames.day,
        className,
      )}
      data-day={day.date.toLocaleDateString()}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-range-start={modifiers.range_start}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      ref={ref}
      size="icon"
      variant="ghost"
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
