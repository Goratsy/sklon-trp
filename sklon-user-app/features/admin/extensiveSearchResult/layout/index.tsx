'use client';

import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { getNormalizedSearchExtensiveFormValues } from '@/features/common/instructorForms/helpers';
import { ExtensiveSearchFormData } from '@/features/common/instructorForms/types';
import { useInstructorSearchStorage } from '@/shared/store/session';
import { Navbar, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';

import { DrawerFilter } from './components/drawerFilter';

export const ExtensiveSearchResultLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const { getInstructorExtensiveSearch } = useInstructorSearchStorage();
  const defaultValues = getNormalizedSearchExtensiveFormValues(getInstructorExtensiveSearch());

  const methods = useForm<ExtensiveSearchFormData>({ defaultValues });

  const backLinkHref =
    pathname.includes('allProfiles') || pathname.includes('allLessons')
      ? '/admin/extensiveSearchResult'
      : '/admin/search';

  return (
    <FormProvider {...methods}>
      <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
        <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 pl-0 shrink-0 min-h-[52px]">
          <BackLink href={backLinkHref} />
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
