import { FC } from 'react';

import { TIME } from '@/features/common/instructorForms/constants';
import { TimeValue } from '@/features/common/instructorForms/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

type TimePickerProps = {
  isExtensiveForm: boolean;
  localStartTime: TimeValue | null;
  localEndTime: TimeValue | null;
  setLocalEndTime: (time: TimeValue | null) => void;
  handleStartTimeChange: (value: TimeValue) => void;
};

export const TimePicker: FC<TimePickerProps> = ({
  handleStartTimeChange,
  isExtensiveForm = true,
  localEndTime,
  localStartTime,
  setLocalEndTime,
}) => {
  const startIndex = localStartTime ? TIME.indexOf(localStartTime) : -1;
  const endIndex = localEndTime ? TIME.indexOf(localEndTime) : -1;

  return (
    <>
      {/* Выбор времени с длительностью для обычного поиска для админа и клиента */}
      {!isExtensiveForm && (
        <div>
          <Typography className="mb-4 mt-3 text-center" color="grey" variant="p" weight="light">
            В какой промежуток Вам будет удобно начать занятие?
          </Typography>

          <div className="flex justify-center items-center gap-[9px]">
            <Typography color="grey" variant="p">
              с
            </Typography>
            <Select
              onValueChange={(v) => handleStartTimeChange(v as TimeValue)}
              value={localStartTime ?? ''}
            >
              <SelectTrigger>
                <SelectValue placeholder="Время" />
              </SelectTrigger>
              <SelectContent>
                {TIME.map((t, i) => (
                  <SelectItem disabled={endIndex !== -1 && i >= endIndex} key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Typography color="grey" variant="p">
              до
            </Typography>
            <Select
              onValueChange={(v) => setLocalEndTime(v as TimeValue)}
              value={localEndTime ?? ''}
            >
              <SelectTrigger>
                <SelectValue placeholder="Время" />
              </SelectTrigger>
              <SelectContent>
                {TIME.map((t, i) => (
                  <SelectItem disabled={startIndex !== -1 && i <= startIndex} key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Выбор времени без длительности для общирного поиска */}
      {isExtensiveForm && (
        <div className="px-[25px]">
          <Typography
            className="mb-4 mt-3 text-center text-balance px-4"
            color="grey"
            variant="p"
            weight="light"
          >
            Укажите время начала и конца периода поиска
          </Typography>

          <div className="flex justify-between items-center mb-[15px]">
            <Typography color="grey" variant="p">
              Начало
            </Typography>

            <Select
              onValueChange={(v) => handleStartTimeChange(v as TimeValue)}
              value={localStartTime ?? ''}
            >
              <SelectTrigger>
                <SelectValue placeholder="Время" />
              </SelectTrigger>
              <SelectContent>
                {TIME.map((t, index) => (
                  <SelectItem disabled={endIndex !== -1 && index >= endIndex} key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center">
            <Typography color="grey" variant="p">
              Конец
            </Typography>

            <Select
              onValueChange={(v) => setLocalEndTime(v as TimeValue)}
              value={localEndTime ?? ''}
            >
              <SelectTrigger>
                <SelectValue placeholder="Время" />
              </SelectTrigger>
              <SelectContent>
                {TIME.map((t, index) => (
                  <SelectItem disabled={startIndex !== -1 && index <= startIndex} key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </>
  );
};
