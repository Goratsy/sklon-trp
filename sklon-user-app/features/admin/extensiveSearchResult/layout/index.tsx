'use client';

import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { getNormalizedSearchExtensiveFormValues } from '@/features/common/instructorForms/helpers';
import { ExtensiveSearchFormData } from '@/features/common/instructorForms/types';
import { useInstructorSearchStorage } from '@/shared/store/session';
import { Navbar, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerFilter } from './components/drawerFilter';

export const ExtensiveSearchResultLayout = ({ children }: { children: ReactNode }) => {
  const { getInstructorExtensiveSearch } = useInstructorSearchStorage();
  const defaultValues = getNormalizedSearchExtensiveFormValues(getInstructorExtensiveSearch());

  const methods = useForm<ExtensiveSearchFormData>({ defaultValues });

  return (
    <FormProvider {...methods}>
      <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
        <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px]">
          <BackLink />
          <Typography
            className="absolute left-1/2 -translate-x-1/2 text-center"
            color="primary"
            variant="h2"
          >
            Поиск
          </Typography>
          <DrawerFilter />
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
