'use client';

import { Funnel } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FC, useState } from 'react';
import { SubmitHandler, useFormContext } from 'react-hook-form';

import { SearchInstructorFilterDrawers } from '@/features/common/instructorForms/components/SearchInstructorFilterDrawers';
import { DEFAULT_EXTENSIVE_SEARCH_FORM_DATA } from '@/features/common/instructorForms/constants';
import { useSportNameToId } from '@/features/common/instructorForms/hooks';
import { mapExtensiveFormToQuery } from '@/features/common/instructorForms/query';
import { ExtensiveSearchFormData } from '@/features/common/instructorForms/types';
import { useInstructorSearchStorage } from '@/shared/store/session';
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
  Label,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';

export const DrawerFilter: FC = () => {
  const router = useRouter();
  const getSportNameToId = useSportNameToId();

  const { clearInstructorExtensiveSearch, setInstructorExtensiveSearch } =
    useInstructorSearchStorage();

  const { handleSubmit, register, reset } = useFormContext<ExtensiveSearchFormData>();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const onSubmit: SubmitHandler<ExtensiveSearchFormData> = (data) => {
    const query = mapExtensiveFormToQuery(data, getSportNameToId);

    const searchParams = new URLSearchParams();

    for (const key of Object.keys(query) as Array<keyof typeof query>) {
      const value = query[key];

      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    }

    setInstructorExtensiveSearch(data);

    const finalQuery = searchParams.toString();
    router.replace(`?${finalQuery}`);

    handleCancel();
  };

  const resetForm = () => {
    clearInstructorExtensiveSearch();
    reset(DEFAULT_EXTENSIVE_SEARCH_FORM_DATA);
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Drawer direction="right" onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        <Funnel
          className="size-5 mx-5 mr-2.5 shrink-0 cursor-pointer duration-200 ease-in-out hover:opacity-70 active:opacity-50"
          color="var(--color-link)"
        />
      </DrawerTrigger>

      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-screen data-[vaul-drawer-direction=right]:w-screen block">
        <DrawerLayout
          className="max-h-screen"
          contentClassName="relative pb-[100px] pt-0 w-full flex flex-col gap-2.5"
          footer={
            <DrawerFooter className="fixed bottom-2 left-1/2 -translate-x-1/2 w-full">
              <div className="flex gap-2.5 justify-center items-center">
                <Button
                  className="text-button-blue"
                  onClick={resetForm}
                  type="button"
                  variant="ghost"
                >
                  Очистить
                </Button>

                <Button onClick={handleSubmit(onSubmit)}>Найти</Button>
              </div>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="relative pt-top px-0">
              <DrawerTitle className="absolute left-1/2 -translate-x-1/2 text-center font-nl text-[16px]">
                Фильтры
              </DrawerTitle>
              <BackLink onClick={handleCancel} />
            </DrawerHeader>
          }
        >
          <form className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-[15px]">
              <div>
                <Label className="pl-[15px] pb-[5px]" htmlFor="sample1">
                  ФИО инструктора
                </Label>
                <Input
                  {...register('fullNameInstructor')}
                  id="sample1"
                  placeholder="Введите ФИО инструктора"
                />
              </div>

              <div>
                <Label className="pl-[15px] pb-[5px]" htmlFor="sample2">
                  ФИО клиента
                </Label>
                <Input
                  {...register('fullNameStudent')}
                  id="sample2"
                  placeholder="Введите ФИО клиента"
                />
              </div>

              <div>
                <Label className="pl-[15px] pb-[5px]" htmlFor="sample3">
                  Номер бронирования
                </Label>
                <Input
                  {...register('bookingNumber')}
                  className="no-arrows"
                  id="sample3"
                  placeholder="Введите номер бронирования"
                  type="number"
                />
              </div>
            </div>

            <SearchInstructorFilterDrawers disableFilters={false} shouldDisplayDuration={false} />
          </form>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
