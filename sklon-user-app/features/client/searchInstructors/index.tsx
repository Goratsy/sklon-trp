'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';
import { FormProvider, SubmitHandler, useForm, useWatch } from 'react-hook-form';

import { InstructorMdCard } from '@/entities';
import { InstructorCardProps } from '@/entities/instructor/card/instructor-md-card';
import { Button, Input, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { SearchFormData } from '../home/components/searchForm/searchForm.types';
import { DrawerFilter } from './components/drawerFilter';
import { formatDateToDisplay, mockDates, mockInstructors } from './searchInstructors.mock';

const onSubmit: SubmitHandler<SearchFormData> = (data) => {
  console.group('Данные формы:');
  console.log(data);
  console.groupEnd();
};

// Функция для сравнения дат (без времени)
const isSameDate = (date1: Date | null, date2: Date | null): boolean => {
  if (!date1 || !date2) return false;
  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
};

export const SearchInstructors = () => {
  const methods = useForm<SearchFormData>({
    defaultValues: {
      dateData: {
        date: mockDates[0], // устанавливаем первую дату по умолчанию
        duration: null,
        endTime: null,
        startTime: null,
      },
      instructor: '',
      resort: '',
      sport: '',
      students: {
        adults: 0,
        children: 0,
        type: 'none',
      },
    },
  });

  // const [instructors, setInstructors] = useState<InstructorCardProps[]>([]);
  const setInstructors = useState<InstructorCardProps[]>([])[1];

  const { handleSubmit, register, setValue } = methods;
  const selectedDate = useWatch({
    control: methods.control,
    defaultValue: mockDates[0],
    name: 'dateData.date',
  });
  const updateFilter = () => {
    handleSubmit(onSubmit)();

    console.group('UpdateFilter');
    console.log('Selected date:', selectedDate);
    console.log('Date in format:', selectedDate?.toLocaleDateString('ru-RU'));
    console.groupEnd();

    setInstructors([]);
  };

  const changeDate = (date: Date) => {
    setValue('dateData.date', date, { shouldValidate: true });
    updateFilter();
  };

  return (
    <FormProvider {...methods}>
      <section className="relative pt-top max-w-maximum mx-auto no-scrollbar">
        <Typography className="block text-center leading-none mb-3" color="primary" variant="h2">
          Выберете инструктора
        </Typography>

        {/* Поиск по инструкторам */}
        <div className="pr-5">
          <div className="flex items-center gap-[13px]">
            <BackLink className="shrink-0" />

            <div className="flex rounded-xl w-full shrink">
              <div className="flex-1">
                <Input
                  {...register('instructor')}
                  className="w-full rounded-[10px] rounded-r-none h-[27px]"
                  placeholder="Поиск инструктора"
                />
              </div>
              <Button
                className="flex-none w-[42px] h-[27px] rounded-[10px] p-0 rounded-l-none text-secondary bg-white border border-input border-l-0 shadow-none duration-200 ease-in-out focus:bg-primary hover:bg-primary hover:border-primary hover:text-white active:opacity-80"
                onClick={updateFilter}
                variant="ghost"
              >
                <Search className="size-4 " />
              </Button>
            </div>

            <DrawerFilter updateFilter={updateFilter} />
          </div>
        </div>

        {/* Кнопки с датами */}
        <div className="px-5 py-5 flex gap-[5px] overflow-x-auto no-scrollbar">
          {mockDates.map((date, index) => {
            const isSelected = isSameDate(date, selectedDate);

            return (
              <Button
                className={`
                  text-white bg-button-primary font-light text-sm px-3.5 py-2 shadow-sm
                  transition-all duration-200 ease-in-out
                  ${isSelected ? 'bg-white text-black' : ''}
                `}
                key={index}
                onClick={() => changeDate(date)}
                size="xs"
                variant="custom"
              >
                {formatDateToDisplay(date)}
              </Button>
            );
          })}
        </div>

        {/* Карточки инструкторов */}
        <div className="flex flex-col gap-[15px] px-5 pb-bottom">
          {mockInstructors.map((mock, index) => (
            <InstructorMdCard
              category={mock.category}
              className="cursor-pointer duration-200 ease-in-out hover:opacity-70 active:opacity-50"
              description={mock.description}
              imageUrl={mock.imageUrl}
              key={index}
              name={mock.name}
              numberReviews={mock.numberReviews}
              rating={mock.rating}
              sport={mock.sport}
            />
          ))}
        </div>
      </section>
    </FormProvider>
  );
};
