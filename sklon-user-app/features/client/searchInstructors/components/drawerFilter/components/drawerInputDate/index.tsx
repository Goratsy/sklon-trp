'use client';

import {
  CalendarDays,
  // Plus
} from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';
import Calendar from '@/shared/ui/calendar';

const time = [
  '4:00',
  '5:00',
  '6:00',
  '7:00',
  '8:00',
  '9:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
  '23:00',
] as const;

type TimeValue = (typeof time)[number];

// Типы для данных компонента — поля опциональны (могут отсутствовать)
type DrawerDateData = {
  date?: Date;
  startTime?: TimeValue;
  endTime?: TimeValue;
  duration?: number;
};

export const DrawerInputDate = () => {
  const { setValue, watch } = useFormContext();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [localDate, setLocalDate] = useState<Date | undefined>(undefined);
  const [localStartTime, setLocalStartTime] = useState<TimeValue | undefined>(undefined);
  const [localEndTime, setLocalEndTime] = useState<TimeValue | undefined>(undefined);
  const [localDuration, setLocalDuration] = useState<number | undefined>(undefined);

  // Получаем сохраненные значения из формы (undefined если нет)
  const formData = watch('dateData') as DrawerDateData | undefined;
  // console.log(formData?.date, formData?.duration, formData?.endTime, formData?.startTime);

  // Форматирование даты для отображения; возвращаем '' если нет даты
  const formatDisplayDate = (data?: DrawerDateData) => {
    // if (!data?.date) return '';
    if (!data) return '';

    const parts: string[] = [];

    const date = data.date ? new Date(data.date) : undefined;

    if (date) {
      const formattedDate = date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      parts.push(formattedDate);
    }

    if (data.startTime && data.endTime) {
      parts.push(`${data.startTime}–${data.endTime}`);
    } else if (data.startTime) {
      parts.push(`с ${data.startTime}`);
    } else if (data.endTime) {
      parts.push(`до ${data.endTime}`);
    }

    if (data.duration) {
      parts.push(`${data.duration}ч`);
    }

    return parts.join(', ');
  };

  // Сохраняем только присутствующие значения (соответствует типу DrawerDateData)
  const handleSave = () => {
    // Если нет выбранной даты — не сохраняем (или можно очищать)
    if (!localDate) {
      // можно: setValue('dateData', undefined);
      setIsDrawerOpen(false);
      return;
    }

    const dateData: DrawerDateData = {
      date: localDate,
      ...(localStartTime ? { startTime: localStartTime } : {}),
      ...(localEndTime ? { endTime: localEndTime } : {}),
      ...(localDuration !== undefined ? { duration: localDuration } : {}),
    };

    setValue('dateData', dateData, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  const handleDurationSelect = (duration: number) => {
    setLocalDuration(duration);
  };

  const handleStartTimeChange = (value: TimeValue) => {
    setLocalStartTime(value);

    const i = time.indexOf(value);
    if (localEndTime && time.indexOf(localEndTime) <= i) {
      setLocalEndTime(time[i + 1] ?? undefined);
    }
  };

  const startIndex = localStartTime ? time.indexOf(localStartTime) : -1;

  const endIndex = localEndTime ? time.indexOf(localEndTime) : -1;

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointer"
          icon={<CalendarDays className="size-[17px] translate-x-px" />}
          placeholder="Дата и время"
          readOnly
          value={formData ? formatDisplayDate(formData!) : ''}
        />
      </DrawerTrigger>

      <DrawerContent
        className="data-[vaul-drawer-direction=bottom]:max-h-[90vh] data-[vaul-drawer-direction=bottom]:mt-12"
        shouldDisplayCloser
      >
        <DrawerLayout
          contentClassName="w-[100vw]"
          footer={
            <DrawerFooter>
              <DrawerClose asChild>
                <Button onClick={handleSave}>Сохранить</Button>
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
          <div>
            <Typography className="mb-4 mt-3 text-center" color="grey" variant="p" weight="light">
              В какой промежуток Вам будет
              <br /> удобно начать занятие?
            </Typography>

            <div className="flex justify-center items-center gap-[9px]">
              <Typography color="grey" variant="p">
                с
              </Typography>

              <Select
                onValueChange={(v) => handleStartTimeChange(v as TimeValue)}
                value={localStartTime}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Время" />
                </SelectTrigger>
                <SelectContent>
                  {time.map((t, index) => (
                    <SelectItem disabled={endIndex !== -1 && index >= endIndex} key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Typography color="grey" variant="p">
                до
              </Typography>

              <Select onValueChange={(v) => setLocalEndTime(v as TimeValue)} value={localEndTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Время" />
                </SelectTrigger>
                <SelectContent>
                  {time.map((t, index) => (
                    <SelectItem
                      disabled={startIndex !== -1 && index <= startIndex}
                      key={t}
                      value={t}
                    >
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {/* 
            <div className="mt-3 flex justify-center">
              <Button
                className="w-[66px] bg-button-blue duration-200 ease-in-out hover:opacity-70 active:opacity-50"
                size="md"
              >
                <Plus className="size-5 text-white" />
              </Button>
            </div> */}
          </div>

          {/* Выбор длительности */}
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
              {[1.5, 2, 3, 4, 5, 6].map((value) => (
                <Button
                  className={`${value === localDuration ? 'bg-button-tertiary text-white' : 'bg-white text-secondary-foreground shadow-sm'}`}
                  key={value}
                  onClick={() => handleDurationSelect(value)}
                  size="md"
                  type="button"
                  variant="custom"
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
