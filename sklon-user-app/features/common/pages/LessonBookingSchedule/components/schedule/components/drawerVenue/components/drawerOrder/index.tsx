'use client';

import { useRouter } from 'next/navigation';
import {
  ChangeEvent,
  ComponentProps,
  FC,
  FormEvent,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useWatch } from 'react-hook-form';
import { Drawer as DrawerPrimitive } from 'vaul';

import { isResponseStatusSuccess } from '@/features/common/common.utils';
import { OrderDraftFormValues } from '@/features/common/order';
import { trackGoal } from '@/shared/analytics/metrica';
import { InstructorMainInfoResponse, OrderAddClientRequest } from '@/shared/api';
import { useIsAuthenticated, useUser } from '@/shared/auth';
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
  ErrorMessage,
  Input,
  Label,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';

import { getTotalPriceWithCurrency } from './helpers';
import {
  useAddClientToOrder,
  useCreateOrder,
  useOrderDetails,
  usePreviewOrder,
  useVenueForm,
} from './hooks';
import { usePhoneAuth } from './hooks/useAuth';
import { getFirstNameOfClientName, getLastNameOfClientName, handleAddClient } from './utils';

type DrawerOrderProps = ComponentProps<typeof DrawerPrimitive.Root> & {
  disableContinueButton: boolean;
  instructorData: InstructorMainInfoResponse | undefined;
  handleOpenPreviewErrorMessage: () => void;
  handleClosePreviewErrorMessage: () => void;
  shouldOpenDrawerByDefault?: boolean;
};

const DrawerOrderComponent: FC<DrawerOrderProps> = ({
  disableContinueButton,
  handleClosePreviewErrorMessage,
  handleOpenPreviewErrorMessage,
  instructorData,
  shouldOpenDrawerByDefault = false,
}) => {
  const isAuthenticated = useIsAuthenticated();
  const userData = useUser();

  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showErrorMessage, setShowErrorMessage] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const bookingStartedRef = useRef(false);

  const router = useRouter();

  // Данные для создания заказа
  const lessons: OrderDraftFormValues['lessons'] = useWatch({ name: 'lessons' });
  const instructorId: OrderDraftFormValues['instructorId'] = useWatch({ name: 'instructorId' });
  const resortId: OrderDraftFormValues['resortId'] = useWatch({ name: 'resortId' });
  const meetingPlaceId: OrderDraftFormValues['meetingPlaceId'] = useWatch({
    name: 'meetingPlaceId',
  });
  const meetingPlaceNameWatch: OrderDraftFormValues['meetingPlaceName'] = useWatch({
    name: 'meetingPlaceName',
  });

  const formData = {
    instructorId: instructorId,
    lessons,
    meetingPlaceId,
    meetingPlaceName: meetingPlaceNameWatch,
    resortId,
  } satisfies OrderDraftFormValues;
  const formDataRef = useRef(formData);
  formDataRef.current = formData;

  // Хук для авторизации по телефону
  const {
    errorText: errorTextPhoneAuth,
    isLoading: isLoadingPhoneAuth,
    startPhoneAuth,
    status: statusPhoneAuth,
    statusText: statusTextPhoneAuth,
    verifyCode,
  } = usePhoneAuth();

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
    orderEndDate,
    orderStartDate,
    resortName,
    sportName,
    totalPrice,
  } = useOrderDetails({ responseData: responseOrderPreview });
  const totalPriceWithCurrency = getTotalPriceWithCurrency(totalPrice ?? 0);

  const { defaultClientName, defaultPhoneNumber, isAdmin, isClient } = useMemo(() => {
    const isAdmin = userData?.role === 'Admin';
    const isClient = userData?.role === 'Client';

    const clientName =
      isAuthenticated && userData ? `${userData.firstName} ${userData.lastName}` : '';

    const phoneNumber = isAuthenticated && userData ? `${userData.phoneNumber}` : '';

    return {
      defaultClientName: !isAdmin ? clientName : '',
      defaultPhoneNumber: !isAdmin ? phoneNumber : '',
      isAdmin,
      isClient,
    };
  }, [userData, isAuthenticated]);

  const { formState, isFormValid, setClientName, setClientPhone, setPrivacyPolicy, setRulesCheck } =
    useVenueForm(defaultPhoneNumber, defaultClientName, isAdmin, isAuthenticated);

  const isProcessOfAuth =
    statusPhoneAuth !== 'idle' && statusPhoneAuth !== 'error' && !isAuthenticated;

  // Добавить к заказу доп. информацию о пользователе
  const { addClient, isLoading: isAddingClient } = useAddClientToOrder();

  // После успешной авторизации подставляем данные из профиля
  useEffect(() => {
    if (statusPhoneAuth !== 'success' || !userData) return;

    const name = `${userData.firstName ?? ''} ${userData.lastName ?? ''}`.trim();
    const phone = userData.phoneNumber ?? '';

    if (formState.clientName !== name) {
      setClientName(name);
    }

    if (formState.clientPhone !== phone) {
      setClientPhone(phone);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    statusPhoneAuth,
    userData?.firstName,
    userData?.lastName,
    userData?.phoneNumber,
    formState.clientName,
    formState.clientPhone,
  ]);

  // Ниже навешиваем на кнопки события
  const handleCancel = () => {
    if (isAddingClient || isCreatingOrder || isCreatingOrderPreview) return;
    setStatusOrderPreview(0);
    setIsDrawerOpen(false);
    setVerificationCode('');
  };

  const handlePreviewOrder = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      handleClosePreviewErrorMessage();
      await createOrderPreview(formData);
    },
    [formData, createOrderPreview, handleClosePreviewErrorMessage],
  );

  const handleCreateBooking = async () => {
    if (globalThis.location.pathname.startsWith('/client')) {
      trackGoal('booking_submit_attempted', {}, { repeatable: true });
    }
    await createOrder(formData as OrderDraftFormValues);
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

  const handleOnCloseErrorMessage = () => {
    setShowErrorMessage(false);
  };

  const handleStartAuth = () => {
    setVerificationCode('');
    startPhoneAuth(formState.clientPhone);
  };

  const handleVerifyCode = () => {
    const firstName = getFirstNameOfClientName(formState.clientName);
    const lastName = getLastNameOfClientName(formState.clientName);
    verifyCode(verificationCode, firstName, lastName);
  };

  useEffect(() => {
    const mounting = async () => {
      if (isResponseStatusSuccess(statusOrderPreview)) {
        setIsDrawerOpen(true);
        if (!bookingStartedRef.current && globalThis.location.pathname.startsWith('/client')) {
          bookingStartedRef.current = true;
          const currentForm = formDataRef.current;
          const lesson = currentForm.lessons[0];
          trackGoal('booking_started', {
            duration_minutes:
              lesson?.startDate && lesson.endDate
                ? Math.round((Date.parse(lesson.endDate) - Date.parse(lesson.startDate)) / 60_000)
                : undefined,
            instructor_id: currentForm.instructorId,
            participant_type: lesson?.age,
            participants_count: lesson?.clientsCount,
            resort_id: currentForm.resortId,
            sport: lesson?.sportId,
          });
        }
      } else if (statusOrderPreview >= 400) {
        handleOpenPreviewErrorMessage();
      }
    };

    mounting();

    return () => {};
  }, [statusOrderPreview, handleOpenPreviewErrorMessage]);

  useEffect(() => {
    const load = async () => {
      if (isResponseStatusSuccess(statusCreateOrder) && !isAdmin && isAuthenticated) {
        router.push('/client?from=successOrder');
        return;
      }

      if (statusCreateOrder >= 400) {
        setShowErrorMessage(true);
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

  useEffect(() => {
    if (!shouldOpenDrawerByDefault || !isAuthenticated) return;

    handleClosePreviewErrorMessage();
    createOrderPreview(formData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldOpenDrawerByDefault, isAuthenticated]);

  const accordionItems = useMemo(() => {
    if (!responseOrderPreview?.instructions) return [];

    return responseOrderPreview.instructions.flatMap((instruction) => {
      const instructionSportName = instruction.sport?.name || sportName;

      return (
        instruction.lessons?.map((lesson) => {
          const lessonDate = lesson?.startDate
            ? new Date(lesson.startDate).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            : orderDate;

          const lessonStartTime = lesson?.startDate
            ? new Date(lesson.startDate).toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })
            : orderStartDate;

          const lessonEndTime = lesson?.endDate
            ? new Date(lesson.endDate).toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })
            : orderEndDate;

          return {
            content: (
              <div className="flex flex-col justify-center items-center gap-4">
                <div className="w-full">
                  <div className="flex flex-col gap-1.5 py-5 border-b border-secondary first:pt-0 last:pb-0 last:border-none">
                    <Typography color="foreground" variant="p" weight="light">
                      Вид спорта: {instructionSportName}
                    </Typography>
                    <Typography color="foreground" variant="p" weight="light">
                      Кол-во учеников: {instruction.clientsCount}
                    </Typography>
                    <Typography color="foreground" variant="p" weight="light">
                      Тариф: {instruction.tariffs?.[0].age === 'GrownUp' ? 'Взрослый' : 'Детский'}
                    </Typography>
                    <Typography color="foreground" variant="p" weight="light">
                      Дата: {lessonDate}
                    </Typography>
                    <Typography color="foreground" variant="p" weight="light">
                      Время занятия: {lessonStartTime} – {lessonEndTime}
                    </Typography>
                    {meetingPlaceName && (
                      <Typography color="foreground" variant="p" weight="light">
                        Место встречи: {meetingPlaceName}
                      </Typography>
                    )}
                  </div>
                </div>
              </div>
            ),
            title: `Занятие ${lessonDate} ${lessonStartTime}`,
          };
        }) || []
      );
    });
  }, [responseOrderPreview, sportName, orderDate, orderStartDate, orderEndDate, meetingPlaceName]);

  // Если нет responseOrderPreview, используем formData.lessons
  if (accordionItems.length === 0 && formData.lessons?.length) {
    for (const [index, lesson] of formData.lessons.entries()) {
      const lessonDate = lesson?.startDate
        ? new Date(lesson.startDate).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : orderDate;

      const lessonDateShort = lesson?.startDate
        ? new Date(lesson.startDate).toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })
        : orderDate;

      const lessonStartTime = lesson?.startDate
        ? new Date(lesson.startDate).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          })
        : orderStartDate;

      const lessonEndTime = lesson?.endDate
        ? new Date(lesson.endDate).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          })
        : orderEndDate;

      accordionItems.push({
        content: (
          <div className="flex flex-col justify-center items-center gap-4">
            <div className="w-full">
              <div className="flex flex-col gap-1.5 py-5 border-b border-secondary first:pt-0 last:pb-0 last:border-none">
                <Typography color="foreground" variant="p" weight="light">
                  Вид спорта: {sportName}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Кол-во учеников: {lesson.clientsCount}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Тариф: {lesson.age === 'GrownUp' ? 'Взрослый' : 'Детский'}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Дата: {lessonDate}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Время занятия: {lessonStartTime} – {lessonEndTime}
                </Typography>
                {index === 0 && meetingPlaceName && (
                  <Typography color="foreground" variant="p" weight="light">
                    Место встречи: {meetingPlaceName}
                  </Typography>
                )}
              </div>
            </div>
          </div>
        ),
        title: `Занятие ${lessonDateShort} в ${lessonStartTime}`,
      });
    }
  }

  // Блок авторизации для неавторизованных пользователей (не админов)
  const authBlock = !isAuthenticated && !isAdmin && (
    <div className="flex flex-col gap-2.5">
      {statusPhoneAuth === 'idle' && (
        <Button
          disabled={!isFormValid || !formState.clientPhone || isLoadingPhoneAuth}
          onClick={handleStartAuth}
          variant="default"
        >
          Авторизоваться
        </Button>
      )}

      {statusPhoneAuth === 'creatingApproval' && (
        <Button disabled variant="default">
          {statusTextPhoneAuth}
        </Button>
      )}

      {statusPhoneAuth === 'awaitingCode' && (
        <>
          <Input
            disabled={isLoadingPhoneAuth}
            maxLength={6}
            onBlur={() => setIsInputFocused(false)}
            onChange={(e) => setVerificationCode(e.target.value.replaceAll(/\D/g, '').slice(0, 6))}
            onFocus={() => setIsInputFocused(true)}
            placeholder="Введите код из SMS"
            value={verificationCode}
          />
          <Button
            disabled={verificationCode.length !== 6 || isLoadingPhoneAuth}
            onClick={handleVerifyCode}
            variant="confirm"
          >
            Подтвердить код
          </Button>
          {errorTextPhoneAuth && (
            <Typography color="destructive" variant="p" weight="light">
              {errorTextPhoneAuth}
            </Typography>
          )}
        </>
      )}

      {(statusPhoneAuth === 'verifyingCode' ||
        statusPhoneAuth === 'checkingClient' ||
        statusPhoneAuth === 'registering' ||
        statusPhoneAuth === 'loggingIn') && (
        <Button disabled variant="default">
          {statusTextPhoneAuth}
        </Button>
      )}

      {statusPhoneAuth === 'error' && (
        <>
          <Typography color="destructive" variant="p" weight="light">
            {errorTextPhoneAuth || 'Ошибка авторизации'}
          </Typography>
          <Button onClick={handleStartAuth} variant="default">
            Попробовать снова
          </Button>
        </>
      )}
    </div>
  );

  return (
    <Drawer
      direction="right"
      onOpenChange={(open) => {
        if (!open) handleCancel();
        else setIsDrawerOpen(true);
      }}
      open={isDrawerOpen}
    >
      <DrawerTrigger asChild>
        <Button
          disabled={disableContinueButton || isCreatingOrderPreview}
          onClick={handlePreviewOrder}
          variant="confirm"
        >
          {isCreatingOrderPreview ? 'Проверка...' : 'Продолжить'}
        </Button>
      </DrawerTrigger>

      <DrawerContent
        className="data-[vaul-drawer-direction=right]:sm:max-w-screen data-[vaul-drawer-direction=right]:w-screen block"
        classNameOverlay="bg-white"
      >
        <DrawerLayout
          className="max-h-screen"
          contentClassName={`relative py-0 ${isInputFocused ? 'pb-[30vh]' : 'pb-[8vh]'} w-full flex flex-col gap-2.5`}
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
              Инструктор: {instructorData?.firstName} {instructorData?.lastName}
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
            <Typography color="black" variant="p" weight="light">
              Итого: {totalPriceWithCurrency}
            </Typography>
          </div>

          <form>
            <div className="mb-[15px]">
              <Label className="pl-[15px] pb-[5px]" htmlFor="FnameLname" required>
                ФИО{isAdmin && ' гостя'}
              </Label>
              <Input
                disabled={isClient || isProcessOfAuth}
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
                disabled={isClient || isProcessOfAuth}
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
                    disabled={isAuthenticated || isProcessOfAuth}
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
                    disabled={isAuthenticated || isProcessOfAuth}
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
              {showErrorMessage && isAuthenticated && (
                <ErrorMessage
                  message="Не удалось забронировать занятие, выберите другое время для бронирования!"
                  onClose={handleOnCloseErrorMessage}
                />
              )}

              {!isAdmin && isAuthenticated && (
                <Button
                  disabled={!isFormValid || isCreatingOrder}
                  onClick={handleCreateBooking}
                  variant="confirm"
                >
                  Создать предбронирование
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

              {authBlock}
            </div>
          </form>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};

export const DrawerOrder = memo(DrawerOrderComponent);
