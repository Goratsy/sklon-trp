'use client';

import { ComponentProps, FC, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Drawer as DrawerPrimitive } from 'vaul';

import { IS_DEV_MODE } from '@/features/common/common.utils';
import { OrderDraftFormValues } from '@/features/common/order';
import { InstructorMainInfoResponse, MeetingPlaceResponse } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';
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
import { MOCK_MEETING_PLACES } from './mock';

type DrawerVenueProps = ComponentProps<typeof DrawerPrimitive.Root> & {
  disableContinueButton: boolean;
  instructorData: InstructorMainInfoResponse | undefined;
};

export const DrawerVenue: FC<DrawerVenueProps> = ({ disableContinueButton, instructorData }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedPlaceId, setSelectedPlaceId] = useState<number | null>(null);

  const { getValues, setValue, watch } = useFormContext<OrderDraftFormValues>();
  const meetingPlaceId = watch('meetingPlaceId');
  const isMeetingPlaceSelected = !!meetingPlaceId;

  const appStorage = useAppStorage();
  const resorts = appStorage.state.resorts;
  const { resortId } = getValues();
  const currentResort = resorts?.find((resort) => resort.id === resortId);
  const meetingPlacesFromStorage = currentResort?.meetingPlaces;

  const handlePlaceSelect = (place: MeetingPlaceResponse) => {
    // Устанавливаем ID выбранного места встречи
    setSelectedPlaceId(place.id ?? null);

    // Обновляем форму - сохраняем ID и имя места встречи
    setValue('meetingPlaceId', place.id);
    setValue('meetingPlaceName', place.placeName);
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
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
            <div className="flex flex-col gap-2.5 border-2 border-secondary border-dashed">
              <Typography color="destructive" variant="p">
                *Только в дев моде
              </Typography>

              {IS_DEV_MODE &&
                MOCK_MEETING_PLACES.map((place) => (
                  <Button
                    key={place.id}
                    onClick={() => handlePlaceSelect(place)}
                    type="button"
                    variant={
                      selectedPlaceId === place.id || meetingPlaceId === place.id
                        ? 'default'
                        : 'ghost'
                    }
                  >
                    {place.placeName}
                  </Button>
                ))}
            </div>

            {meetingPlacesFromStorage &&
              meetingPlacesFromStorage.map((place) => (
                <Button
                  key={place.id}
                  onClick={() => handlePlaceSelect(place)}
                  type="button"
                  variant={
                    selectedPlaceId === place.id || meetingPlaceId === place.id
                      ? 'default'
                      : 'ghost'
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
