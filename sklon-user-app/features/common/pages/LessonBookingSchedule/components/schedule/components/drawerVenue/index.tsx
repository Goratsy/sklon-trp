'use client';

import { ComponentProps, FC, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Drawer as DrawerPrimitive } from 'vaul';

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
  ErrorMessage,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerOrder } from './components/drawerOrder';

type DrawerVenueProps = ComponentProps<typeof DrawerPrimitive.Root> & {
  disableContinueButton: boolean;
  instructorData: InstructorMainInfoResponse | undefined;
  shouldOpenDrawerByDefault?: boolean;
};

export const DrawerVenue: FC<DrawerVenueProps> = ({
  disableContinueButton,
  instructorData,
  shouldOpenDrawerByDefault = false,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(shouldOpenDrawerByDefault);
  const [selectedPlaceId, setSelectedPlaceId] = useState<number | 'none' | null>(null);
  const [showErrorMessage, setShowErrorMessage] = useState(false);

  const { getValues, setValue, watch } = useFormContext<OrderDraftFormValues>();
  const meetingPlaceId = watch('meetingPlaceId');
  const isMeetingPlaceSelected = !!meetingPlaceId;

  const appStorage = useAppStorage();
  const resorts = appStorage.state.resorts;
  const { resortId } = getValues();
  const currentResort = resorts?.find((resort) => resort.id === resortId);
  const meetingPlacesFromStorage = currentResort?.meetingPlaces;

  const handlePlaceSelect = (place: MeetingPlaceResponse | 'none') => {
    if (place !== 'none') {
      // Устанавливаем ID выбранного места встречи
      setSelectedPlaceId(place.id ?? null);

      // Обновляем форму - сохраняем ID и имя места встречи
      setValue('meetingPlaceId', place.id);
      setValue('meetingPlaceName', place.placeName);
    } else {
      // Устанавливаем места встречи "никакое"
      setSelectedPlaceId(place);

      // Обновляем форму - сохраняем ID и имя места встречи
      setValue('meetingPlaceId', 'none');
      setValue('meetingPlaceName', 'Не указывать место встречи');
    }
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const handleClosePreviewErrorMessage = () => {
    setShowErrorMessage(false);
  };
  const handleOpenPreviewErrorMessage = () => {
    setShowErrorMessage(true);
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
              {showErrorMessage ? (
                <ErrorMessage
                  className="text-left"
                  message="Не удалось забронировать занятие, выберите другое время!"
                  onClose={handleClosePreviewErrorMessage}
                />
              ) : (
                <Typography className="text-center" color="destructive" variant="p">
                  *Место встречи можно будет изменить
                </Typography>
              )}

              <div className="flex gap-2.5 mt-5">
                <Button disabled variant="ghost">
                  Карта курорта
                </Button>
                <DrawerOrder
                  disableContinueButton={!isMeetingPlaceSelected}
                  handleClosePreviewErrorMessage={handleClosePreviewErrorMessage}
                  handleOpenPreviewErrorMessage={handleOpenPreviewErrorMessage}
                  instructorData={instructorData}
                  shouldOpenDrawerByDefault={shouldOpenDrawerByDefault}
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

          <Button
            onClick={() => handlePlaceSelect('none')}
            type="button"
            variant={selectedPlaceId === 'none' || meetingPlaceId === 'none' ? 'default' : 'ghost'}
          >
            Не указывать место встречи
          </Button>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
