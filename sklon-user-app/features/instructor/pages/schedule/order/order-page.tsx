'use client';

import { ChevronDown, ChevronUp, Copy, CreditCard } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import type { OrderResponse } from '@/shared/api';

import { api } from '@/shared/api';
import { useUser } from '@/shared/store/auth';
import { Button, Checkbox, ErrorMessage, Input, Label, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

const INSTRUCTOR_BACK = '/instructor/schedule';
const INSTRUCTOR_HOME = '/instructor';
const ADMIN_HOME = '/admin';

interface CartLesson {
  id: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration: string;
  sportType?: string;
  adults?: number;
  children?: number;
  isExpanded: boolean;
  cost: number;
  meetingPlace?: string;
}

interface LessonFromStorage {
  date: string;
  startTime: string;
  duration: string;
  sportType?: string;
  adults?: number;
  children?: number;
}

interface OrderPageProps {
  /** Если передан — загружаем заказ с API. Если нет — корзина из sessionStorage */
  orderId?: string;
  /** Для админа: ID инструктора (для back link и блока ФИО/телефон) */
  instructorId?: number;
}

function isoToDateDisplay(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

function isoToTimeDisplay(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function getDurationHours(startIso: string, endIso: string): number {
  return (
    Math.round(
      ((new Date(endIso).getTime() - new Date(startIso).getTime()) / (60 * 60 * 1000)) * 100,
    ) / 100
  );
}

function orderToCartLessons(order: OrderResponse): CartLesson[] {
  const result: CartLesson[] = [];
  let index = 0;
  for (const instr of order.instructions ?? []) {
    const lessons = instr.lessons ?? [];
    const meetingPlace = instr.resort?.meetingPlace ?? 'Здание администрации';
    const sportType = instr.sport?.name ?? 'Горные лыжи';
    const instructionPrice = instr.price ?? 0;
    const pricePerLesson =
      lessons.length > 0 ? instructionPrice / lessons.length : instructionPrice;
    const clientsCount = instr.clientsCount ?? 0;
    for (const lesson of lessons) {
      const startDate = lesson.startDate ?? '';
      const endDate = lesson.endDate ?? '';
      const durationHours = startDate && endDate ? getDurationHours(startDate, endDate) : 1;
      result.push({
        adults: clientsCount,
        children: 0,
        cost: Math.round(pricePerLesson),
        date: isoToDateDisplay(startDate || new Date().toISOString()),
        duration: String(durationHours),
        endTime: endDate ? isoToTimeDisplay(endDate) : undefined,
        id: lesson.id ?? `lesson-${index}`,
        isExpanded: index === 0,
        meetingPlace,
        sportType,
        startTime: startDate ? isoToTimeDisplay(startDate) : '00:00',
      });
      index += 1;
    }
  }
  return result;
}

function calculateEndTime(startTime: string, duration: string): string {
  const [h, m] = startTime.split(':').map(Number);
  const durationHours = Number.parseFloat(duration);
  const totalMinutes = h * 60 + m + durationHours * 60;
  const endH = Math.floor(totalMinutes / 60);
  const endM = totalMinutes % 60;
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
}

const STORAGE_KEY = 'instructor-cart-lessons';

const ORDER_STATUS_RU: Record<string, string> = {
  Canceled: 'Отменён',
  Closed: 'Закрыт',
  Payed: 'Оплачен',
  WaitingForPayment: 'Ожидает оплаты',
};

function orderStatusToRussian(status: string | undefined): string {
  if (!status) return '';
  return ORDER_STATUS_RU[status] ?? status;
}

/** Таймер обратного отсчёта 15 минут (MM:SS), обновляется каждую секунду. */
function usePaymentCountdown(active: boolean): string {
  const [secondsLeft, setSecondsLeft] = React.useState(15 * 60);

  React.useEffect(() => {
    if (!active) return;
    setSecondsLeft(15 * 60);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [active]);

  const m = Math.floor(secondsLeft / 60);
  const s = secondsLeft % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Одна страница заказа: и корзина (без orderId), и просмотр созданного заказа (с orderId).
 */
/** ФИО "Фамилия Имя Отчество" → { firstName, lastName } для API */
function parseFioForApi(fio: string): { firstName: string; lastName?: string } {
  const parts = fio.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '' };
  if (parts.length === 1) return { firstName: parts[0] };
  return { firstName: parts.slice(1).join(' '), lastName: parts[0] };
}

export function OrderPage({ instructorId, orderId }: OrderPageProps): React.JSX.Element {
  const user = useUser();
  const isAdmin = user?.role === 'Admin';
  const backHref =
    isAdmin && instructorId != null
      ? `/admin/extensiveSearchResult/schedule?instructorId=${instructorId}`
      : isAdmin
        ? '/admin/findInstructorBy'
        : INSTRUCTOR_BACK;
  const homeHref = isAdmin ? ADMIN_HOME : INSTRUCTOR_HOME;

  const isOrderMode = Boolean(orderId && orderId.trim() !== '');
  const [order, setOrder] = React.useState<OrderResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [agreementPersonalData, setAgreementPersonalData] = React.useState(false);
  const [agreementService, setAgreementService] = React.useState(true);
  const [isLinkCopied, setIsLinkCopied] = React.useState(false);
  const [lessons, setLessons] = React.useState<CartLesson[]>([]);
  // Для админа: ФИО и телефон гостя (ручка POST /api/orders/add-client с createClient)
  const [clientFio, setClientFio] = React.useState('');
  const [clientPhone, setClientPhone] = React.useState('');
  const [isAddingClient, setIsAddingClient] = React.useState(false);
  const [addClientError, setAddClientError] = React.useState<string | null>(null);
  const [clientAttached, setClientAttached] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(isOrderMode);

  const isWaitingForPayment = isOrderMode && order?.status === 'WaitingForPayment';
  const paymentCountdown = usePaymentCountdown(Boolean(isWaitingForPayment));

  // Режим заказа: грузим с API. Режим корзины: грузим из sessionStorage.
  React.useEffect(() => {
    if (isOrderMode) {
      const id = Number(orderId);
      if (Number.isNaN(id) || id <= 0) {
        setError('Неверный идентификатор заказа');
        setIsLoading(false);
        return;
      }
      let cancelled = false;
      const fetchOrder = async () => {
        try {
          const result = await api.orders.getById({ path: { id } });
          if (cancelled) return;
          if ('data' in result && result.data) {
            setOrder(result.data);
            setLessons(orderToCartLessons(result.data));
            setError(null);
          } else {
            setError('Не удалось загрузить заказ');
          }
        } catch {
          if (!cancelled) setError('Ошибка при загрузке заказа');
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      };
      void fetchOrder();
      return () => {
        cancelled = true;
      };
    }

    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: LessonFromStorage[] = JSON.parse(saved);
        const cartLessons: CartLesson[] = parsed.map((lesson, index) => ({
          ...lesson,
          cost: Number.parseFloat(lesson.duration) * 2500,
          endTime: calculateEndTime(lesson.startTime, lesson.duration),
          id: `lesson-${index}`,
          isExpanded: index === 0,
          meetingPlace: 'Здание администрации',
        }));
        setLessons(cartLessons);
      } catch {
        // ignore
      }
    }
    setIsLoading(false);
    return () => {};
  }, [orderId, isOrderMode]);

  const totalStudents = React.useMemo(
    () => lessons.reduce((sum, l) => sum + (l.adults ?? 0) + (l.children ?? 0), 0),
    [lessons],
  );
  const tariff = React.useMemo(
    () => (lessons.some((l) => (l.adults ?? 0) > 0) ? 'Взрослый' : 'Детский'),
    [lessons],
  );
  const sportType = React.useMemo(() => lessons[0]?.sportType ?? 'Горные лыжи', [lessons]);
  const totalCost = React.useMemo(
    () => (order?.price != null ? order.price : lessons.reduce((s, l) => s + l.cost, 0)),
    [order?.price, lessons],
  );

  const toggleLessonExpanded = React.useCallback((lessonId: string) => {
    setLessons((prev) =>
      prev.map((l) => (l.id === lessonId ? { ...l, isExpanded: !l.isExpanded } : l)),
    );
  }, []);

  const handleDeleteLesson = React.useCallback(
    (lessonId: string) => {
      if (isOrderMode) return;
      setLessons((prev) => {
        const updated = prev.filter((l) => l.id !== lessonId);
        const toSave = updated.map((lesson) => ({
          adults: lesson.adults,
          children: lesson.children,
          date: lesson.date,
          duration: lesson.duration,
          sportType: lesson.sportType,
          startTime: lesson.startTime,
        }));
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
        return updated;
      });
    },
    [isOrderMode],
  );

  const handleCopyPaymentLink = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText('https://payment.example.com/...');
      setIsLinkCopied(true);
      setTimeout(() => setIsLinkCopied(false), 3000);
    } catch {
      // ignore
    }
  }, []);

  /** POST /api/orders/add-client — привязать клиента (админ создаёт по ФИО и телефону) */
  const handleAddClient = React.useCallback(async () => {
    if (!order?.id || !clientFio.trim() || !clientPhone.trim()) {
      setAddClientError('Заполните ФИО и номер телефона');
      return;
    }
    setIsAddingClient(true);
    setAddClientError(null);
    try {
      const { firstName, lastName } = parseFioForApi(clientFio);
      if (!firstName.trim()) {
        setAddClientError('Введите ФИО гостя');
        return;
      }
      const res = await api.orders.addClient({
        body: {
          createClient: {
            firstName: firstName.trim(),
            lastName: lastName?.trim() || undefined,
            phoneNumber: clientPhone.trim(),
          },
          orderId: order.id,
        },
      });
      if ('error' in res && res.error) {
        const err = res.error as { detail?: string; message?: string };
        setAddClientError(err.detail ?? err.message ?? 'Не удалось привязать клиента');
        return;
      }
      setClientAttached(true);
    } catch (error_) {
      setAddClientError(error_ instanceof Error ? error_.message : 'Не удалось привязать клиента');
    } finally {
      setIsAddingClient(false);
    }
  }, [order?.id, clientFio, clientPhone]);

  const handleBankCardOrCash = React.useCallback(() => {
    // TODO: привязать к оплате банковской картой/наличными по макету
  }, []);

  const formatDateForDisplay = React.useCallback((dateStr: string) => {
    const parts = dateStr.split('.');
    return parts.length >= 3 ? `${parts[0]}.${parts[1]}.${parts[2]}` : dateStr;
  }, []);

  const formatTimeForDisplay = React.useCallback((timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    const rounded = Math.round((m ?? 0) / 15) * 15;
    if (rounded >= 60) return `${String((h ?? 0) + 1).padStart(2, '0')}:00`;
    return `${String(h ?? 0).padStart(2, '0')}:${String(rounded).padStart(2, '0')}`;
  }, []);

  const formatHours = React.useCallback((hours: string) => {
    const num = Number.parseFloat(hours);
    if (num === 1) return 'час';
    if (num < 5) return 'часа';
    return 'часов';
  }, []);

  if (isOrderMode && error) {
    return (
      <div className="min-h-screen bg-background pt-4">
        <div className="w-full max-w-maximum mx-auto bg-white min-h-screen">
          <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px]">
            <BackLink href={backHref} />
            <Typography
              className="absolute left-1/2 -translate-x-1/2 text-center"
              color="primary"
              variant="h2"
            >
              {isAdmin ? 'Состав заказа' : 'Ваш заказ'}
            </Typography>
            <div className="w-8" />
          </div>
          <div className="px-5 py-6">
            <ErrorMessage message={error} />
          </div>
        </div>
      </div>
    );
  }

  if (isOrderMode && isLoading) {
    return (
      <div className="min-h-screen bg-background pt-4">
        <div className="w-full max-w-maximum mx-auto bg-white min-h-screen">
          <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px]">
            <BackLink href={backHref} />
            <Typography
              className="absolute left-1/2 -translate-x-1/2 text-center"
              color="primary"
              variant="h2"
            >
              {isAdmin ? 'Состав заказа' : 'Ваш заказ'}
            </Typography>
            <div className="w-8" />
          </div>
          <div className="flex flex-1 items-center justify-center min-h-[50vh]">
            <SpinnerLogo className="size-9" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-4">
      <div className="w-full max-w-maximum mx-auto bg-white min-h-screen">
        <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px]">
          <BackLink href={backHref} />
          <Typography
            className="absolute left-1/2 -translate-x-1/2 text-center"
            color="primary"
            variant="h2"
          >
            {isAdmin ? 'Состав заказа' : 'Ваш заказ'}
          </Typography>
          <Link className="text-link text-sm" href={homeHref}>
            Главная
          </Link>
        </div>

        <div className="px-5 mb-6 space-y-2">
          <Typography className="text-secondary-foreground" variant="p">
            Количество учеников: {totalStudents}
          </Typography>
          <Typography className="text-secondary-foreground" variant="p">
            Тариф: {tariff}
          </Typography>
          <Typography className="text-secondary-foreground" variant="p">
            Вид спорта: {sportType}
          </Typography>
          {isOrderMode && order?.status && (
            <Typography className="text-secondary-foreground" variant="p">
              Статус заказа: {orderStatusToRussian(order.status)}
              {isWaitingForPayment && ` (${paymentCountdown})`}
            </Typography>
          )}
          <Typography className="mt-4 font-medium" variant="p">
            Занятия:
          </Typography>
        </div>

        <div className="px-5 mb-6 space-y-3">
          {lessons.map((lesson) => (
            <div className="bg-secondary/30 rounded-[25px] p-4 shadow-sm" key={lesson.id}>
              <button
                className="w-full flex items-center justify-between text-left"
                onClick={() => toggleLessonExpanded(lesson.id)}
                type="button"
              >
                <Typography className="font-normal" variant="p">
                  Занятие {formatDateForDisplay(lesson.date)} в{' '}
                  {formatTimeForDisplay(lesson.startTime)}
                </Typography>
                {lesson.isExpanded ? (
                  <ChevronUp className="size-5 text-secondary-foreground shrink-0 ml-2" />
                ) : (
                  <ChevronDown className="size-5 text-secondary-foreground shrink-0 ml-2" />
                )}
              </button>

              {lesson.isExpanded && (
                <div className="mt-4 space-y-2">
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Количество часов: {lesson.duration} {formatHours(lesson.duration)}
                    </Typography>
                  </div>
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Место встречи: {lesson.meetingPlace ?? 'Здание администрации'}
                    </Typography>
                  </div>
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Дата: {formatDateForDisplay(lesson.date)}
                    </Typography>
                  </div>
                  {lesson.endTime && (
                    <div>
                      <Typography
                        className="text-secondary-foreground text-sm block"
                        variant="span"
                      >
                        Время занятия: {formatTimeForDisplay(lesson.startTime)} -{' '}
                        {formatTimeForDisplay(lesson.endTime)}
                      </Typography>
                    </div>
                  )}
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Стоимость: {lesson.cost.toLocaleString('ru-RU')}₽
                    </Typography>
                  </div>
                  {!isOrderMode && (
                    <div className="pt-3 flex justify-center mt-2">
                      <Button
                        className="bg-button-delete text-red-600 hover:opacity-80 rounded-lg px-6 text-xs h-[26px] py-0 font-normal w-auto"
                        onClick={() => handleDeleteLesson(lesson.id)}
                        size="xs"
                        variant="ghost"
                      >
                        Удалить
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {(lessons.length > 0 || (order?.price != null && order.price > 0)) && (
          <div className="px-5 mb-6">
            <Typography className="text-lg font-semibold" variant="p">
              Итого: {totalCost.toLocaleString('ru-RU')}₽
            </Typography>
          </div>
        )}

        {/* Для админа: ФИО и телефон гостя + привязать к заказу (POST /api/orders/add-client) */}
        {isAdmin && isOrderMode && order?.id && (
          <div className="px-5 mb-6 space-y-3">
            <Typography className="font-medium" variant="p">
              Данные гостя
            </Typography>
            <div className="space-y-2">
              <Label htmlFor="clientFio">
                ФИО гостя <span className="text-red-500">*</span>
              </Label>
              <Input
                disabled={clientAttached}
                id="clientFio"
                onChange={(e) => setClientFio(e.target.value)}
                placeholder="Введите ФИО гостя"
                value={clientFio}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientPhone">
                Номер телефона гостя <span className="text-red-500">*</span>
              </Label>
              <Input
                disabled={clientAttached}
                id="clientPhone"
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="Введите номер телефона гостя"
                type="tel"
                value={clientPhone}
              />
            </div>
            {addClientError && <ErrorMessage message={addClientError} />}
            {!clientAttached && (
              <Button
                disabled={isAddingClient || !clientFio.trim() || !clientPhone.trim()}
                onClick={handleAddClient}
                size="default"
                variant="default"
              >
                {isAddingClient ? 'Привязка...' : 'Привязать клиента к заказу'}
              </Button>
            )}
            {clientAttached && (
              <Typography className="text-green-600 text-sm" variant="span">
                Клиент привязан
              </Typography>
            )}
          </div>
        )}

        <div className="px-5 mb-24 space-y-3">
          <div className="flex items-start gap-3">
            <Checkbox
              checked={agreementPersonalData}
              className="mt-0.5"
              id="agreementPersonalData"
              onCheckedChange={(checked) => setAgreementPersonalData(Boolean(checked))}
            />
            <Label className="text-sm text-link cursor-pointer" htmlFor="agreementPersonalData">
              Согласие на обработку персональных данных
            </Label>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              checked={agreementService}
              className="mt-0.5"
              id="agreementService"
              onCheckedChange={(checked) => setAgreementService(Boolean(checked))}
            />
            <Label className="text-sm text-link cursor-pointer" htmlFor="agreementService">
              Соглашение с политикой сервиса
            </Label>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 px-[25px] pb-8 pt-4 bg-white border-t border-secondary">
          <div className="w-full max-w-maximum mx-auto space-y-3">
            {isAdmin && isOrderMode ? (
              <>
                <Button
                  className="w-full"
                  onClick={handleCopyPaymentLink}
                  size="default"
                  variant={isLinkCopied ? 'ghost' : 'confirm'}
                >
                  {isLinkCopied ? (
                    <Typography className="text-primary" variant="p">
                      Ссылка скопирована!
                    </Typography>
                  ) : (
                    <>
                      <Copy className="size-5 mr-2" />
                      Отправить ссылку на оплату
                    </>
                  )}
                </Button>
                <Button
                  className="w-full"
                  onClick={handleBankCardOrCash}
                  size="default"
                  variant="confirm"
                >
                  <CreditCard className="size-5 mr-2" />
                  Банковская карта или наличные
                </Button>
              </>
            ) : (
              <Button
                className="w-full"
                onClick={handleCopyPaymentLink}
                size="default"
                variant={isLinkCopied ? 'ghost' : 'confirm'}
              >
                {isLinkCopied ? (
                  <Typography className="text-primary" variant="p">
                    Ссылка скопирована в буфер обмена!
                  </Typography>
                ) : (
                  <>
                    <Copy className="size-5 mr-2" />
                    Скопировать ссылку на оплату
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
