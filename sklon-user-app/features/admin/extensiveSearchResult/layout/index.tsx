'use client';

import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { DEFAULT_EXTENSIVE_SEARCH_FORM_DATA } from '@/features/common/instructorForms/constants';
import { ExtensiveSearchFormData } from '@/features/common/instructorForms/types';
import { Navbar, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerFilter } from './components/drawerFilter';

export const ExtensiveSearchResultLayout = ({ children }: { children: ReactNode }) => {
  const methods = useForm<ExtensiveSearchFormData>({
    defaultValues: DEFAULT_EXTENSIVE_SEARCH_FORM_DATA,
  });

  return (
    <FormProvider {...methods}>
      <section className="relative pt-top pb-navbar max-w-maximum mx-auto no-scrollbar">
        <Typography className="block text-center leading-none mb-3" color="primary" variant="h2">
          Поиск
        </Typography>

        <div className="flex justify-between items-center gap-[13px] mb-5">
          <BackLink />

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
