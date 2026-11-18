'use client';

import { ReactNode, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { InstructorMdCardData } from '@/entities/instructor/card/instructor-md-card';
import { Navbar, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerFilter } from './components/drawerFilter';
import { defaultFormValues, onSubmit } from './findInstructorBy.helpers';
import { SearchFormData } from './findInstructorBy.types';

export const FindInstructorByLayout = ({ children }: { children: ReactNode }) => {
  const methods = useForm<SearchFormData>({
    defaultValues: defaultFormValues,
  });

  // const [instructors, setInstructors] = useState<InstructorCardProps[]>([]);
  const setInstructors = useState<InstructorMdCardData[]>([])[1];

  const { handleSubmit } = methods;

  const selectedDate = useWatch({
    control: methods.control,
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

  return (
    <FormProvider {...methods}>
      <section className="relative pt-top pb-navbar max-w-maximum mx-auto no-scrollbar">
        <Typography className="block text-center leading-none mb-3" color="primary" variant="h2">
          Поиск
        </Typography>

        <div className="flex justify-between items-center gap-[13px] mb-5">
          <BackLink />

          <DrawerFilter updateFilter={updateFilter} />
        </div>

        {children}

        <Navbar
          paths={{ home: '/', profile: '/admin/profile', search: '/admin/search' }}
          temporaryIsAdmin
        />
      </section>
    </FormProvider>
  );
};
