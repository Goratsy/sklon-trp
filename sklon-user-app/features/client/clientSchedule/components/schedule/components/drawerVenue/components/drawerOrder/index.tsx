'use client';

import { useRouter } from 'next/navigation';
import { ChangeEvent, ComponentProps, FC, FormEvent, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { Drawer as DrawerPrimitive } from 'vaul';

import { calculateDuration, formatDateToFull } from '@/features/common/instructorForms/utils';
import { OrderDraftFormValues } from '@/features/common/order';
import { InstructorMainInfoResponse } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';
import { useUser } from '@/shared/store/auth';
import {
  Accordion,
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Label,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { useCreateOrder, useLessonFormatter, useVenueForm } from './hooks';

type DrawerOrderProps = ComponentProps<typeof DrawerPrimitive.Root> & {
  disableContinueButton: boolean;
  instructorData: InstructorMainInfoResponse | undefined;
};

export const DrawerOrder: FC<DrawerOrderProps> = ({ disableContinueButton, instructorData }) => {
  const router = useRouter();
  const {
    state: { resorts, sports },
  } = useAppStorage();

  const formData = useWatch<OrderDraftFormValues>();
  const userData = useUser();

  const phoneNumber = userData?.phoneNumber || '';
  const clientName = formData.lessons?.[0]?.clientsNames?.[0] || '';

  const meetingPlaceName = formData.meetingPlaceName;
  const resortName = resorts?.find((resort) => resort.id === formData.resortId)?.name || '';
  const sportName =
    sports?.find((sport) => sport.id === formData.lessons?.[0]?.sportId)?.name || '';
  const orderDate = formatDateToFull(formData.lessons![0].startDate ?? '');
  const orderStartDate = formData.lessons![0].startDate?.split('T')[1].slice(0, 5);
  const orderEndDate = formData.lessons![0].endDate?.split('T')[1].slice(0, 5);
  const orderDuration =
    formData.lessons?.[0]?.startDate && formData.lessons?.[0]?.endDate
      ? calculateDuration(formData.lessons[0].startDate, formData.lessons[0].endDate)
      : 0;
  const labelAmountOfLessons = useLessonFormatter(formData.lessons?.length ?? 0);

  const { formState, isFormValid, setClientName, setClientPhone, setPrivacyPolicy, setRulesCheck } =
    useVenueForm(phoneNumber, clientName);

  const { createOrder, isLoading, status } = useCreateOrder();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const redirectToHome = (e: FormEvent) => {
    e.preventDefault();
    // todo types
    createOrder(formData as OrderDraftFormValues);

    if (status >= 200 && status <= 299) {
      const role = userData?.role;

      if (role === 'Client') router.push('/client?from=successOrder');
      else if (role === 'Admin') router.push('/admin?from=successOrder');
      router.push('/client?from=successOrder');
    }
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const accordionItems = [
    {
      content: (
        <div className="flex flex-col justify-center items-center gap-4">
          <div className="w-full">
            <div className="flex flex-col gap-1.5 py-5  border-b border-secondary first:pt-0 last:pb-0 last:border-none">
              <Typography color="foreground" variant="p" weight="light">
                Количество часов: {orderDuration} {orderDuration === 1 ? 'час' : 'часа'}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                Место встречи: {meetingPlaceName}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                Дата: {orderDate}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                Время занятия: {orderStartDate} – {orderEndDate}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                {/* todo */}
                Стоимость: 5000₽
              </Typography>
            </div>
          </div>
        </div>
      ),
      title: `Занятие ${orderDate} в ${orderStartDate}`,
    },
    {
      content: (
        <div className="flex flex-col justify-center items-center gap-4">
          <div className="w-full">
            <div className="flex flex-col gap-1.5 py-5  border-b border-secondary first:pt-0 last:pb-0 last:border-none">
              <Typography color="foreground" variant="p" weight="light">
                Количество часов: {orderDuration} {orderDuration === 1 ? 'час' : 'часа'}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                Место встречи: {meetingPlaceName}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                Дата: {orderDate}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                Время занятия: {orderStartDate} – {orderEndDate}
              </Typography>
              <Typography color="foreground" variant="p" weight="light">
                {/* todo */}
                Стоимость: 5000₽
              </Typography>
            </div>
          </div>

          {/* <Button className="w-1/3" size="md" variant="delete">
            Удалить
          </Button> */}
        </div>
      ),
      title: `Абонемент (${labelAmountOfLessons})`,
    },
  ];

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
          header={
            <DrawerHeader className="pb-8 px-0 pt-0">
              <div className="relative mt-top">
                <DrawerTitle className="relative block font-nl text-[16px]">Ваш заказ</DrawerTitle>
                <BackLink className="absolute left-0 -top-0.5" onClick={handleCancel} />
              </div>
            </DrawerHeader>
          }
        >
          <div className="flex flex-col gap-2.5 mb-2.5">
            <Typography variant="p" weight="light">
              Инструктор: {instructorData?.firstName} {instructorData?.firstName}
            </Typography>
            <Typography variant="p" weight="light">
              Количество учеников: {formData.lessons![0].clientsCount}
            </Typography>
            <Typography variant="p" weight="light">
              Тариф: {formData.lessons![0].age === 'GrownUp' ? 'Взрослый' : 'Детский'}
            </Typography>
            <Typography variant="p" weight="light">
              Вид спорта: {sportName}
            </Typography>
            <Typography variant="p" weight="light">
              Курорт: {resortName}
            </Typography>
            <Typography variant="p" weight="light">
              Занятия:
            </Typography>
          </div>

          <div className="mb-2.5">
            <Accordion
              accordionItems={accordionItems}
              collapsible
              triggerClassName="relative text-[16px]"
              type="single"
              variant="asCard"
            />
          </div>

          <div className="mb-4">
            {/* <Typography className="mb-0.5" color="destructive" variant="p" weight="light">
              Скидка: -3000₽
            </Typography>
            <Typography
              as="div"
              className="leading-none mb-2"
              color="destructive"
              variant="span"
              weight="light"
            >
              Скидка предоставляется в соответствии с тарифным планом
            </Typography> */}
            <Typography color="black" variant="p" weight="light">
              {/* todo */}
              Итого: 12000₽
            </Typography>
          </div>

          <form>
            <div className="mb-[15px]">
              <Label className="pl-[15px] pb-[5px]" htmlFor="FnameLname" required>
                ФИО
              </Label>
              <Input
                id="FnameLname"
                onChange={(e: ChangeEvent<HTMLInputElement>) => setClientName(e.target.value)}
                placeholder="Введите ФИО"
                value={formState.clientName}
              />
            </div>

            <div className="mb-7">
              <Label className="pl-[15px] pb-[5px]" htmlFor="phoneNumber" required>
                Номер телефона
              </Label>
              <Input
                id="phoneNumber"
                onChange={(e: ChangeEvent<HTMLInputElement>) => setClientPhone(e.target.value)}
                placeholder="Введите номер телефона"
                value={formState.clientPhone}
              />
            </div>

            <div className="flex items-center gap-2.5 mb-[15px]">
              <Checkbox
                checked={formState.privacyPolicy}
                id="termsPersonalData"
                onClick={() => setPrivacyPolicy(!formState.privacyPolicy)}
              />
              <Label htmlFor="termsPersonalData">
                <a
                  className="text-link duration-200 ease-in-out hover:opacity-70 active:opacity-50"
                  href="/"
                >
                  Согласие на обработку персональных данных
                </a>
              </Label>
            </div>

            <div className="flex items-center gap-2.5 ">
              <Checkbox
                checked={formState.rulesCheck}
                id="termService"
                onClick={() => setRulesCheck(!formState.rulesCheck)}
              />
              <Label htmlFor="termService">
                <a
                  className="text-link duration-200 ease-in-out hover:opacity-70 active:opacity-50"
                  href="/"
                >
                  Соглашение с политикой сервиса
                </a>
              </Label>
            </div>

            <div className="fixed bottom-2 gap-0 left-1/2 -translate-x-1/2 w-full px-[25px] pb-5 max-w-maximum">
              <Button
                disabled={!isFormValid || isLoading}
                onClick={redirectToHome}
                variant="confirm"
              >
                {isLoading ? 'Создаем заказ...' : 'Оплатить'}
              </Button>
            </div>
          </form>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
