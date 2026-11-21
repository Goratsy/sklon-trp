'use client';

import { User } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { MAX_STUDENTS, MIN_STUDENTS } from '@/features/common/instructorForms/constants';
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

import { TariffsFormData } from '../../tariffs.types';

const AGE_TYPES = {
  Child: { description: 'от 3-х до 16-ти лет', label: 'Дети', maxAge: 16, minAge: 3 },
  GrownUp: { description: 'старше 16 лет', label: 'Взрослые', minAge: 17 },
} as const;

const formatStudents = (data?: { type: 'Child' | 'GrownUp' | null; amount: number }) => {
  if (!data || !data.type || data.amount === 0) return '';

  const typeInfo = AGE_TYPES[data.type];
  return `${typeInfo.label}: ${data.amount}`;
};

export const DrawerInputStudent = () => {
  const { setValue, watch } = useFormContext<TariffsFormData>();

  const formStudents = watch('students');
  const currentType = formStudents?.type || null;
  const currentAmount = formStudents?.amount || 0;

  const [type, setType] = useState<'Child' | 'GrownUp' | null>(currentType);
  const [amount, setAmount] = useState<number>(currentAmount);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleIncrement = (selectedType: 'Child' | 'GrownUp') => {
    // Если выбран другой тип - сбрасываем и устанавливаем новый
    if (type !== selectedType) {
      setType(selectedType);
      setAmount(1);
    } else {
      // Если уже выбран этот тип - увеличиваем количество
      setAmount((prev) => Math.min(prev + 1, 10)); // Максимум 10, можно изменить
    }
  };

  const handleDecrement = (selectedType: 'Child' | 'GrownUp') => {
    // Уменьшаем только если выбран этот тип
    if (type !== selectedType) return;

    const newAmount = Math.max(0, amount - 1);
    setAmount(newAmount);

    // Если количество стало 0, сбрасываем тип
    if (newAmount === 0) {
      setType(null);
    }
  };

  const handleSave = () => {
    setValue(
      'students',
      {
        amount: amount,
        type: amount > 0 ? type : null,
      },
      { shouldValidate: true },
    );

    setInputValue(formatStudents({ amount, type }));
    setIsDrawerOpen(false);
  };

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger asChild>
        <div className="col-span-2">
          <Input
            className="block w-full"
            icon={<User className="size-[17px] translate-x-px" />}
            placeholder="Ученики"
            readOnly
            value={inputValue}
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
                  disabled={type === 'Child' || amount === MIN_STUDENTS}
                  isIncrement={false}
                  onClick={() => handleDecrement('GrownUp')}
                />
                <span
                  className={`w-4 text-center duration-200 transition-colors ease-in-out ${type === 'Child' ? 'text-secondary' : ''}`}
                >
                  {type === 'GrownUp' ? amount : 0}
                </span>
                <QuantitiesButton
                  disabled={(type === 'Child' || amount === MAX_STUDENTS) && amount !== 0}
                  isIncrement
                  onClick={() => handleIncrement('GrownUp')}
                />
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
                  disabled={type === 'GrownUp' || amount === MIN_STUDENTS}
                  isIncrement={false}
                  onClick={() => handleDecrement('Child')}
                />
                <span
                  className={`w-4 text-center duration-200 transition-colors ease-in-out ${
                    type === 'GrownUp' ? 'text-secondary' : ''
                  }`}
                >
                  {type === 'Child' ? amount : 0}
                </span>
                <QuantitiesButton
                  disabled={(type === 'GrownUp' || amount === MAX_STUDENTS) && amount !== 0}
                  isIncrement
                  onClick={() => handleIncrement('Child')}
                />
              </div>
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
