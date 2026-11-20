'use client';

import { ChevronUp } from 'lucide-react';
import { FC, useMemo, useState } from 'react';

import { cn } from '@/shared/lib/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/shared/shadcn/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/shadcn/popover';
import { Button, Checkbox, Label } from '@/shared/ui';

type ComboboxProps = {
  values: string[];
  /**
   * Вызывается при изменении выбранных значений
   */
  onChange?: (selected: string[]) => void;

  /**
   * (опционально) стартовые выбранные значения для неконтролируемого режима
   */
  defaultSelected?: string[];

  /**
   * (опционально) кол-во выводимых первых значений
   */
  numberFirstValues?: number;
  classNameContent?: string;
  popoverContentAlign?: 'center' | 'end' | 'start';
  classNameTriggerButton?: string;
};

export const Combobox: FC<ComboboxProps> = ({
  classNameContent,
  classNameTriggerButton,
  defaultSelected = [],
  numberFirstValues = 7,
  onChange,
  popoverContentAlign,
  values,
}) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(defaultSelected);

  const [search, setSearch] = useState('');

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const allChecked = values.length > 0 && selected.length === values.length;
  const noneChecked = selected.length === 0;
  const indeterminate = !noneChecked && !allChecked;

  const emitChange = (next: string[]) => {
    setSelected(next);
    onChange?.(next);
  };

  const toggleValue = (value: string) => {
    const next = selectedSet.has(value)
      ? selected.filter((v) => v !== value)
      : [...selected, value];

    emitChange(next);

    setSearch('');
  };

  const toggleAll = () => {
    const next = allChecked ? [] : [...values];
    emitChange(next);

    setSearch('');
  };

  const buttonLabel = `Выбрано ${selected.length}`;

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger asChild>
        <Button
          aria-expanded={open}
          className={cn(
            'relative max-w-[200px] shadow-sm text-sm font-light',
            classNameTriggerButton,
          )}
          role="combobox"
          size="md"
          variant="ghost"
        >
          <span className="truncate">{buttonLabel}</span>

          <ChevronUp className={`absolute right-1 opacity-50 ${open ? 'rotate-180' : ''}`} />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align={popoverContentAlign}
        className={cn('shadow-sm p-3.5 rounded-[20px] min-w-[250px]', classNameContent)}
        sideOffset={5}
      >
        <Command>
          <CommandInput
            className="border border-input placeholder:text-secondary rounded-xl"
            onValueChange={setSearch}
            placeholder="Поиск..."
            value={search}
          />

          <CommandList className="no-scrollbar">
            <CommandEmpty>Ничего не найдено</CommandEmpty>

            <CommandGroup className="pb-0">
              {/* Select all */}
              <CommandItem
                className="gap-2 px-0 pb-0 flex-col justify-start items-start"
                value="__all__"
              >
                <div className="flex gap-2.5 items-center justify-start">
                  <Checkbox
                    checked={allChecked ? true : indeterminate ? 'indeterminate' : false}
                    id="combobox_select_all"
                    onCheckedChange={() => toggleAll()}
                  />
                  <Label className="cursor-pointer select-none" htmlFor="combobox_select_all">
                    Выбрать всё
                  </Label>
                </div>

                <div className="w-full h-px bg-input " />
              </CommandItem>

              {/* Items */}
              {values.slice(0, numberFirstValues).map((value) => {
                const checked = selectedSet.has(value);
                const id = `combobox_${value}`;

                return (
                  <CommandItem className="gap-2.5 px-0 last:pb-0" key={value} value={value}>
                    <Checkbox
                      checked={checked}
                      id={id}
                      onCheckedChange={() => toggleValue(value)}
                    />
                    <Label className="cursor-pointer select-none" htmlFor={id}>
                      {value}
                    </Label>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
