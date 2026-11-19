'use client';

import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
  QuantitiesButton,
  Typography,
} from '@/shared/ui';

type StudentsData = {
  type: 'adults' | 'children' | 'none';
  adults: number;
  children: number;
};

const formatStudents = (data?: StudentsData) => {
  if (!data || data.type === 'none') return '';
  if (data.type === 'adults') return `Взрослые: ${data.adults}`;
  if (data.type === 'children') return `Дети: ${data.children}`;
  return '';
};

export const DrawerInputStudent = () => {
  const { setValue, watch } = useFormContext();

  const formStudents = watch('students') as StudentsData | undefined;

  const [adults, setAdults] = useState<number>(formStudents?.adults ?? 0);
  const [children, setChildren] = useState<number>(formStudents?.children ?? 0);
  const [type, setType] = useState<StudentsData['type']>(formStudents?.type ?? 'none');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const incAdults = () => {
    setType('adults');
    setAdults((p) => p + 1);
    setChildren(0);
  };

  const decAdults = () => {
    setAdults((p) => Math.max(0, p - 1));
    setType(adults - 1 > 0 ? 'adults' : 'none');
  };

  const incChildren = () => {
    setType('children');
    setChildren((p) => p + 1);
    setAdults(0);
  };

  const decChildren = () => {
    setChildren((p) => Math.max(0, p - 1));
    setType(children - 1 > 0 ? 'children' : 'none');
  };

  const handleSave = () => {
    setValue(
      'students',
      {
        adults,
        children,
        type,
      },
      { shouldValidate: true },
    );

    setIsDrawerOpen(false);
  };

  const inputValue = formatStudents(formStudents);

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger asChild>
        <div className="col-span-2">
          <Input
            className="block w-full"
            icon={<Trophy className="size-[17px] translate-x-px" />}
            placeholder="Ученики"
            readOnly
            value={inputValue ?? ''}
          />
        </div>
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          contentClassName="w-maximum px-[45px] max-mobile:w-[100vw]"
          footer={
            <DrawerFooter>
              <Button onClick={handleSave}>Сохранить</Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Ученики</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="flex flex-col gap-[18px]">
            {/* Взрослые */}
            <div className="flex justify-between items-center">
              <div className="flex flex-col gap-2">
                <Typography className="leading-none" variant="p">
                  Взрослые
                </Typography>
                <Typography className="leading-none" color="greyLight" variant="span">
                  старше 16 лет
                </Typography>
              </div>
              <div className="flex gap-[22px] items-center">
                <QuantitiesButton
                  disabled={type === 'children'}
                  isIncrement={false}
                  onClick={decAdults}
                />
                <span
                  className={`w-4 text-center duration-200 transition-colors ease-in-out ${type === 'children' ? 'text-secondary' : ''}`}
                >
                  {adults}
                </span>
                <QuantitiesButton disabled={type === 'children'} isIncrement onClick={incAdults} />
              </div>
            </div>

            {/* Дети */}
            <div className="flex justify-between items-center">
              <div className="flex flex-col gap-2">
                <Typography className="leading-none" variant="p">
                  Дети
                </Typography>
                <Typography className="leading-none" color="greyLight" variant="span">
                  от 3-х до 16-ти лет
                </Typography>
              </div>
              <div className="flex gap-[22px] items-center">
                <QuantitiesButton
                  disabled={type === 'adults'}
                  isIncrement={false}
                  onClick={decChildren}
                />
                <span
                  className={`w-4 text-center duration-200 transition-colors ease-in-out ${type === 'adults' ? 'text-secondary' : ''}`}
                >
                  {children}
                </span>
                <QuantitiesButton disabled={type === 'adults'} isIncrement onClick={incChildren} />
              </div>
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
