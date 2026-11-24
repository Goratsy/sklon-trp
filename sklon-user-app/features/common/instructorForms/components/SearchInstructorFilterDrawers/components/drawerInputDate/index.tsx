'use client';

import { CalendarDays } from 'lucide-react';
import { FC, useMemo, useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { DURATIONS, TIME } from '@/features/common/instructorForms/constants';
import { SearchFormData, TimeValue } from '@/features/common/instructorForms/types';
import {
  Button,
  Calendar,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Typography,
} from '@/shared/ui';

import { TimePicker } from './components/TimePicker';

type DrawerInputDateProps = {
  disabledInput: boolean;
  isExtensiveForm?: boolean;
};

type DrawerDateData = SearchFormData['dateData'];

export const DrawerInputDate: FC<DrawerInputDateProps> = ({
  disabledInput,
  isExtensiveForm = true,
}) => {
  const { setValue, watch } = useFormContext<{
    dateData?: DrawerDateData;
  }>();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [localDate, setLocalDate] = useState<Date | null>(null);
  const [localStartTime, setLocalStartTime] = useState<TimeValue | null>(null);
  const [localEndTime, setLocalEndTime] = useState<TimeValue | null>(null);
  const [localDuration, setLocalDuration] = useState<number | null>(null);

  const formData = watch('dateData');

  // Проверка изменения данных
  const isChanged = useMemo(() => {
    return (
      (formData?.date?.getTime() ?? null) !== (localDate?.getTime() ?? null) ||
      formData?.startTime !== localStartTime ||
      formData?.endTime !== localEndTime ||
      formData?.duration !== localDuration
    );
  }, [formData, localDate, localStartTime, localEndTime, localDuration]);

  const formatDisplayDate = (data?: DrawerDateData) => {
    if (!data) return '';
    const parts: string[] = [];
    if (data.date) {
      parts.push(
        new Date(data.date).toLocaleDateString('ru-RU', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }),
      );
    }
    if (data.startTime && data.endTime) parts.push(`${data.startTime}–${data.endTime}`);
    else if (data.startTime) parts.push(`с ${data.startTime}`);
    else if (data.endTime) parts.push(`до ${data.endTime}`);
    if (data.duration) parts.push(`${data.duration}ч`);
    return parts.join(', ');
  };

  const handleSave = () => {
    if (!localDate) return;

    const dateData: DrawerDateData = {
      date: localDate,
      duration: localDuration,
      endTime: localEndTime,
      startTime: localStartTime,
    };
    setValue('dateData', dateData, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  const handleClear = () => {
    setLocalDate(null);
    setLocalStartTime(null);
    setLocalEndTime(null);
    setLocalDuration(null);
  };

  const handleStartTimeChange = (value: TimeValue) => {
    setLocalStartTime(value);
    const i = TIME.indexOf(value);
    if (localEndTime && TIME.indexOf(localEndTime) <= i) {
      setLocalEndTime(TIME[i + 1] ?? null);
    }
  };

  const handleOpenDrawer = (open: boolean) => {
    setIsDrawerOpen(open);
    if (open) {
      setLocalDate(formData?.date ?? null);
      setLocalStartTime(formData?.startTime ?? null);
      setLocalEndTime(formData?.endTime ?? null);
      setLocalDuration(formData?.duration ?? null);
    } else {
      handleSave();
    }
  };

  return (
    <Drawer onOpenChange={handleOpenDrawer} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointer"
          disabled={disabledInput}
          icon={<CalendarDays className="size-[17px] translate-x-px" />}
          placeholder="Дата и время"
          readOnly
          value={formatDisplayDate(formData)}
        />
      </DrawerTrigger>

      <DrawerContent
        className="data-[vaul-drawer-direction=bottom]:max-h-[90vh] data-[vaul-drawer-direction=bottom]:mt-12"
        shouldDisplayCloser
      >
        <DrawerLayout
          contentClassName="w-[100vw]"
          footer={
            <DrawerFooter className="flex justify-between">
              <Button onClick={handleClear} variant="ghost">
                Очистить
              </Button>
              <DrawerClose asChild>
                <Button disabled={!isChanged || !localDate} onClick={handleSave}>
                  Сохранить
                </Button>
              </DrawerClose>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Дата и время</DrawerTitle>
            </DrawerHeader>
          }
        >
          {/* Календарь */}
          <Calendar
            className="flex justify-center border-b border-secondary pb-7 px-[45px]"
            mode="single"
            onChange={(date) => setLocalDate(date as Date)}
            value={localDate ?? undefined}
          />

          {/* Выбор времени */}
          <TimePicker
            handleStartTimeChange={handleStartTimeChange}
            isExtensiveForm={isExtensiveForm}
            localEndTime={localEndTime}
            localStartTime={localStartTime}
            setLocalEndTime={setLocalEndTime}
          />

          {/* Выбор длительности если не обширная форма инструктора */}
          {!isExtensiveForm && (
            <div className="px-[66px]">
              <Typography
                className="mb-[15px] mt-4 text-center"
                color="grey"
                variant="p"
                weight="light"
              >
                Длительность занятия в часах
              </Typography>

              <div className="grid grid-cols-3 gap-2.5">
                {DURATIONS.map((value) => (
                  <Button
                    className={`${value === localDuration ? 'bg-button-tertiary text-white' : 'bg-white text-secondary-foreground shadow-sm'}`}
                    key={value}
                    onClick={() => setLocalDuration(value)}
                    size="md"
                    type="button"
                    variant="custom"
                  >
                    {value}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
