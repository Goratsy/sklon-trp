import { useCallback, useMemo, useState } from 'react';

import { calculateDuration, formatDateToFull } from '@/features/common/instructorForms/utils';
import { OrderDraftFormValues } from '@/features/common/order';
import { api, ResortResponse, SportResponse } from '@/shared/api/client';
import { User } from '@/shared/store/auth';

export type VenueFormState = {
  privacyPolicy: boolean;
  rulesCheck: boolean;
  clientName: string;
  clientPhone: string;
};

export const useVenueForm = (defaultPhone: string, defaultName: string) => {
  const [formState, setFormState] = useState<VenueFormState>({
    clientName: defaultName,
    clientPhone: defaultPhone,
    privacyPolicy: false, // Согласие на обработку персональных данных
    rulesCheck: false, // Соглашение с политикой сервиса
  });

  const setPrivacyPolicy = (value: boolean) => {
    setFormState((prev) => ({ ...prev, privacyPolicy: value }));
  };

  const setRulesCheck = (value: boolean) => {
    setFormState((prev) => ({ ...prev, rulesCheck: value }));
  };

  const setClientName = (value: string) => {
    setFormState((prev) => ({ ...prev, clientName: value }));
  };

  const setClientPhone = (value: string) => {
    setFormState((prev) => ({ ...prev, clientPhone: value }));
  };

  // Проверка, все ли обязательные поля заполнены
  const isFormValid =
    formState.privacyPolicy &&
    formState.rulesCheck &&
    formState.clientName.trim() !== '' &&
    formState.clientPhone.trim() !== '';

  return {
    formState,
    isFormValid,
    setClientName,
    setClientPhone,
    setPrivacyPolicy,
    setRulesCheck,
  };
};

// Запрос на создание заказа

interface UseCreateOrderResult {
  createOrder: (formData: OrderDraftFormValues) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
  status: number;
}

export const useCreateOrder = (): UseCreateOrderResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const createOrder = useCallback(async (formData: Partial<OrderDraftFormValues>) => {
    const firstLesson = formData.lessons?.[0];
    if (
      !formData.instructorId ||
      !formData.resortId ||
      !formData.lessons?.length ||
      !firstLesson?.sportId ||
      !firstLesson?.age ||
      !firstLesson?.clientsCount ||
      !firstLesson?.startDate ||
      !firstLesson?.endDate
    ) {
      throw new Error('Order form data is incomplete (check sport, resort, lesson dates)');
    }

    try {
      setIsLoading(true);
      setError(null);

      // Всегда отправляем время в локальном часовом поясе пользователя в формате "2026-02-14T13:30"
      // (источник мог прийти в UTC — тогда 10:30Z = 13:30 МСК, парсим Date и форматируем локально)
      const toApiDateTime = (iso: string): string => {
        const d = new Date(iso);
        const y = d.getFullYear();
        const M = String(d.getMonth() + 1).padStart(2, '0');
        const D = String(d.getDate()).padStart(2, '0');
        const h = String(d.getHours()).padStart(2, '0');
        const m = String(d.getMinutes()).padStart(2, '0');
        return `${y}-${M}-${D}T${h}:${m}`;
      };

      // Тело строго как в Swagger: только instructorId, resortId, lessons (без meetingPlaceId, без clientsNames)
      const lessons = formData.lessons!.map((lesson) => ({
        age: lesson.age!,
        clientsCount: lesson.clientsCount!,
        endDate: toApiDateTime(lesson.endDate!),
        sportId: lesson.sportId!,
        startDate: toApiDateTime(lesson.startDate!),
      }));

      const body: Record<string, unknown> = {
        instructorId: formData.instructorId,
        lessons,
        resortId: formData.resortId,
      };

      const response = await api.orders.create({ body });

      setStatus(response.response.status);
    } catch (error_) {
      setError(error_ as Error);
      setStatus(400);
      throw error_;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    createOrder,
    error,
    isLoading,
    status,
  };
};

// Детали заказа

type UseOrderDetailsParams = {
  resorts?: ResortResponse[];
  sports?: SportResponse[];
  formData: Partial<OrderDraftFormValues> | null;
  userData: User | null;
};

// Форматтер для корректного отображения количества занятий
function useLessonFormatter(amount: number): string {
  return useMemo(() => {
    const lastDigit = amount % 10;
    const lastTwoDigits = amount % 100;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
      return `${amount} занятий`;
    }

    if (lastDigit === 1) {
      return `${amount} занятие`;
    }

    if (lastDigit >= 2 && lastDigit <= 4) {
      return `${amount} занятия`;
    }

    return `${amount} занятий`;
  }, [amount]);
}

export function useOrderDetails({ formData, resorts, sports, userData }: UseOrderDetailsParams) {
  const phoneNumber = userData?.phoneNumber || '';
  const clientName = formData?.lessons?.[0]?.clientsNames?.[0] || '';

  const meetingPlaceName = formData?.meetingPlaceName;
  const resortName = resorts?.find((resort) => resort.id === formData?.resortId)?.name || '';
  const sportName =
    sports?.find((sport) => sport.id === formData?.lessons?.[0]?.sportId)?.name || '';
  const orderDate = formatDateToFull(formData?.lessons![0].startDate ?? '');
  const orderStartDate = formData?.lessons![0].startDate?.split('T')[1].slice(0, 5);
  const orderEndDate = formData?.lessons![0].endDate?.split('T')[1].slice(0, 5);
  const orderDuration =
    formData?.lessons?.[0]?.startDate && formData?.lessons?.[0]?.endDate
      ? calculateDuration(formData?.lessons[0].startDate, formData?.lessons[0].endDate)
      : 0;
  const labelAmountOfLessons = useLessonFormatter(formData?.lessons?.length ?? 0);

  return {
    clientName,
    labelAmountOfLessons,
    meetingPlaceName,
    orderDate,
    orderDuration,
    orderEndDate,
    orderStartDate,
    phoneNumber,
    resortName,
    sportName,
  };
}
