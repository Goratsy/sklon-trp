'use client';

import { useRouter } from 'next/navigation';
import { ChangeEvent, ComponentProps, FC, FormEvent, useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { Drawer as DrawerPrimitive } from 'vaul';

import { isResponseStatusSuccess } from '@/features/common/common.utils';
import { OrderDraftFormValues } from '@/features/common/order';
import { InstructorMainInfoResponse, OrderAddClientRequest } from '@/shared/api';
import { useIsAuthenticated, useUser } from '@/shared/auth';
import { useAppStorage } from '@/shared/store/app';
import {
  Accordion,
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Label,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { getTotalPriceWithCurrency } from './helpers';
import {
  useAddClientToOrder,
  useCreateOrder,
  useOrderDetails,
  usePreviewOrder,
  useVenueForm,
} from './hooks';
import { getFirstNameOfClientName, getLastNameOfClientName, handleAddClient } from './utils';

type DrawerOrderProps = ComponentProps<typeof DrawerPrimitive.Root> & {
  disableContinueButton: boolean;
  instructorData: InstructorMainInfoResponse | undefined;
};

export const DrawerOrder: FC<DrawerOrderProps> = ({ disableContinueButton, instructorData }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const router = useRouter();

  const { setOrderDraft } = useAppStorage();

  const userData = useUser();
  const isAuthenticated = useIsAuthenticated();
  const isAdmin = userData?.role === 'Admin';
  const isClient = userData?.role === 'Client';

  const formData = useWatch<OrderDraftFormValues>();

  // Создаем превью заказа
  const {
    createOrderPreview,
    isLoading: isCreatingOrderPreview,
    responseData: responseOrderPreview,
    setStatus: setStatusOrderPreview,
    status: statusOrderPreview,
  } = usePreviewOrder();

  // Создаем заказ
  const {
    createOrder,
    isLoading: isCreatingOrder,
    orderId,
    status: statusCreateOrder,
  } = useCreateOrder();

  // Обработка пришедших данных с заказа
  const {
    meetingPlaceName,
    orderDate,
    orderDuration,
    orderEndDate,
    orderStartDate,
    resortName,
    sportName,
    totalPrice,
  } = useOrderDetails({ responseData: responseOrderPreview });
  const totalPriceWithCurrency = getTotalPriceWithCurrency(totalPrice ?? 0);

  // форма с ФИО и номером телефона и другими стейтами
  const clientName = isAuthenticated ? `${userData?.firstName} ${userData?.lastName}` : null;
  const phoneNumber = isAuthenticated ? `${userData?.phoneNumber}` : null;

  const defaultPhoneNumber = !isAdmin && phoneNumber ? phoneNumber : '';
  const defaultClientName = !isAdmin && clientName ? clientName : '';

  const { formState, isFormValid, setClientName, setClientPhone, setPrivacyPolicy, setRulesCheck } =
    useVenueForm(defaultPhoneNumber, defaultClientName, isAdmin);

  // Добавить к заказу доп. информацию о пользователе
  const { addClient, isLoading: isAddingClient } = useAddClientToOrder();

  // Ниже навешиваем на кнопки события
  const handleAuthClick = () => {
    if (isAuthenticated) return;
    setOrderDraft({
      form: formData as OrderDraftFormValues,
      pendingRedirect: `/client/${formData.instructorId}/schedule`,
      shouldShowPreview: false,
    });

    router.push('/login');
  };

  const handleCancel = () => {
    if (isAddingClient || isCreatingOrder || isCreatingOrderPreview) return;

    setStatusOrderPreview(0);
    setIsDrawerOpen(false);
  };

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    // todo types
    await createOrderPreview(formData as OrderDraftFormValues);
  };

  const handlePay = async () => {
    // todo types
    await createOrder(formData as OrderDraftFormValues);

    // дальше — логика оплаты (позже)
  };

  const handleSendPaymentLink = async (e: FormEvent) => {
    e.preventDefault();

    await createOrder(formData as OrderDraftFormValues);

    // дальше — отправка ссылки
  };

  const handleCashPayment = async (e: FormEvent) => {
    e.preventDefault();

    await createOrder(formData as OrderDraftFormValues);

    // дальше — наличка / карта
  };

  useEffect(() => {
    const mounting = async () => {
      if (isResponseStatusSuccess(statusOrderPreview)) {
        setIsDrawerOpen(true);
      }
    };

    mounting();

    return () => {};
  }, [statusOrderPreview]);

  useEffect(() => {
    const load = async () => {
      if (isResponseStatusSuccess(statusCreateOrder) && !isAdmin && isAuthenticated) {
        router.push('/client?from=successOrder');
      }
    };

    load();

    return () => {};
  }, [statusCreateOrder, router, isAuthenticated, isAdmin]);

  useEffect(() => {
    const load = async () => {
      if (isResponseStatusSuccess(statusCreateOrder) && isAdmin && isAuthenticated) {
        const addClientPayload: OrderAddClientRequest = {
          createClient: {
            firstName: getFirstNameOfClientName(formState.clientName),
            lastName: getLastNameOfClientName(formState.clientName),
            phoneNumber: formState.clientPhone,
          },
          orderId,
        };

        await handleAddClient({
          addClient,
          payload: addClientPayload,
        });

        router.push('/admin?from=successOrder');
      }
    };

    load();

    return () => {};
  }, [
    statusCreateOrder,
    orderId,
    formState.clientName,
    addClient,
    formState.clientPhone,
    router,
    isAuthenticated,
    isAdmin,
  ]);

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
                Стоимость: {totalPriceWithCurrency}
              </Typography>
            </div>
          </div>
        </div>
      ),
      title: `Занятие ${orderDate} в ${orderStartDate}`,
    },
  ];

  return (
    <Drawer direction="right" onOpenChange={handleCancel} open={isDrawerOpen}>
      <DrawerTrigger asChild>
        <Button
          disabled={disableContinueButton || isCreatingOrderPreview}
          onClick={handleCreateOrder}
          variant="confirm"
        >
          {isCreatingOrderPreview ? 'Бронирование...' : 'Продолжить'}
        </Button>
      </DrawerTrigger>

      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-screen data-[vaul-drawer-direction=right]:w-screen block">
        <DrawerLayout
          className="max-h-screen"
          contentClassName="relative pt-0 w-full flex flex-col gap-2.5 pb-0"
          footer={
            <DrawerFooter>
              {!isAuthenticated && !isAdmin && (
                <Button onClick={handleAuthClick} variant="default">
                  Авторизоваться
                </Button>
              )}
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="pb-8 px-0 pt-0">
              <div className="relative mt-top">
                <DrawerTitle className="relative block font-nl text-[16px]">
                  {!isAdmin ? 'Ваш заказ' : 'Составь заказа'}
                </DrawerTitle>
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
              Итого: {totalPriceWithCurrency}
            </Typography>
          </div>
          {isAuthenticated && (
            <form>
              <div className="mb-[15px]">
                <Label className="pl-[15px] pb-[5px]" htmlFor="FnameLname" required>
                  ФИО{isAdmin && ' гостя'}
                </Label>
                <Input
                  disabled={isClient}
                  id="FnameLname"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setClientName(e.target.value)}
                  placeholder={`Введите ФИО ${isAdmin ? 'клиента' : ''}`}
                  value={formState.clientName}
                />
              </div>

              <div className="mb-7">
                <Label className="pl-[15px] pb-[5px]" htmlFor="phoneNumber" required>
                  Номер телефона{isAdmin && ' гостя'}
                </Label>
                <Input
                  disabled={isClient}
                  id="phoneNumber"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setClientPhone(e.target.value)}
                  placeholder={`Введите номер телефона ${isAdmin ? 'клиента' : ''}`}
                  value={formState.clientPhone}
                />
              </div>

              {!isAdmin && (
                <div className="pb-7">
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

                  <div className="flex items-center gap-2.5">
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
                </div>
              )}

              <div className="flex flex-col gap-2.5 w-full max-w-maximum">
                {!isAdmin && isAuthenticated && (
                  <Button
                    disabled={!isFormValid || isCreatingOrder}
                    onClick={handlePay}
                    variant="confirm"
                  >
                    Оплатить
                  </Button>
                )}

                {isAdmin && isAuthenticated && (
                  <>
                    <Button
                      disabled={!isFormValid || isAddingClient}
                      onClick={handleSendPaymentLink}
                      variant="confirm"
                    >
                      Отправить ссылку на оплату
                    </Button>

                    <Button
                      disabled={!isFormValid || isAddingClient}
                      onClick={handleCashPayment}
                      variant="confirm"
                    >
                      Банковская карта или наличные
                    </Button>
                  </>
                )}
              </div>
            </form>
          )}
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
