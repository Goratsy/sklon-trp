'use client';

import { ComponentProps, FC, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Drawer as DrawerPrimitive } from 'vaul';

import { OrderDraftFormValues } from '@/features/common/order';
import { InstructorMainInfoResponse, MeetingPlaceResponse } from '@/shared/api';
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerOrder } from './components/drawerOrder';
import { MEETING_PLACES } from './constants';

type DrawerVenueProps = ComponentProps<typeof DrawerPrimitive.Root> & {
  disableContinueButton: boolean;
  instructorData: InstructorMainInfoResponse | undefined;
};

export const DrawerVenue: FC<DrawerVenueProps> = ({ disableContinueButton, instructorData }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedPlaceId, setSelectedPlaceId] = useState<number | null>(null);
  const { setValue, watch } = useFormContext<OrderDraftFormValues>();

  // Получаем текущее значение meetingPlaceId из формы
  const meetingPlaceId = watch('meetingPlaceId');

  // Проверяем, выбран ли meetingPlaceId
  const isMeetingPlaceSelected = !!meetingPlaceId;

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const handlePlaceSelect = (place: MeetingPlaceResponse) => {
    // Устанавливаем ID выбранного места встречи
    setSelectedPlaceId(place.id ?? null);

    // Обновляем форму - сохраняем ID места встречи
    setValue('meetingPlaceId', place.id);

    // Можно также сохранить название места, если это нужно
    // setValue('meetingPlaceName', place.name);
  };

  return (
    <Drawer direction="right" onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger asChild>
        <Button disabled={disableContinueButton} variant="confirm">
          Продолжить
        </Button>
      </DrawerTrigger>

      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-screen data-[vaul-drawer-direction=right]:w-screen block">
        <DrawerLayout
          className="max-h-screen"
          contentClassName="relative pb-[100px] pt-0 w-full flex flex-col gap-2.5"
          footer={
            <DrawerFooter className="fixed bottom-2 gap-0 left-1/2 -translate-x-1/2 w-full">
              <Typography className="text-center" color="destructive" variant="p">
                *Место встречи можно будет изменить
              </Typography>
              <div className="flex gap-2.5 mt-5">
                <Button disabled variant="ghost">
                  Карта курорта
                </Button>
                <DrawerOrder
                  disableContinueButton={!isMeetingPlaceSelected}
                  instructorData={instructorData}
                />
              </div>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="pb-8 px-0 pt-0">
              <div className="relative mt-top">
                <DrawerTitle className="relative block font-nl text-[16px]">
                  Место встречи
                </DrawerTitle>
                <BackLink className="absolute left-0 -top-0.5" onClick={handleCancel} />
              </div>
            </DrawerHeader>
          }
        >
          <div className="flex flex-col gap-2.5">
            {MEETING_PLACES.map((place) => (
              <Button
                key={place.id}
                onClick={() => handlePlaceSelect(place)}
                type="button"
                variant={
                  selectedPlaceId === place.id || meetingPlaceId === place.id ? 'default' : 'ghost'
                }
              >
                {place.placeName}
              </Button>
            ))}
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
