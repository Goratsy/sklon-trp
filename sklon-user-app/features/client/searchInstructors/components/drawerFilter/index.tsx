'use client';

import { Funnel } from 'lucide-react';
import { FC, useState } from 'react';

import { SearchInstructorFilterDrawers } from '@/features/common/instructorForms/components/SearchInstructorFilterDrawers';
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

type DrawerFilterProps = { updateFilter: () => void; disableFilters?: boolean };

export const DrawerFilter: FC<DrawerFilterProps> = ({ disableFilters, updateFilter }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleSave = () => {
    // TODO сделать
    updateFilter();
    setIsDrawerOpen(false);
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Drawer direction="right" onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger disabled={!!disableFilters}>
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
              <Button onClick={handleSave}>Сохранить</Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="pt-top px-0">
              <DrawerTitle className="block font-nl text-[16px]">Фильтры</DrawerTitle>
              <BackLink onClick={handleCancel} />
            </DrawerHeader>
          }
        >
          <SearchInstructorFilterDrawers disableFilters={!!disableFilters} />
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
