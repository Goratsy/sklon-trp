import { useCallback, useMemo, useState } from 'react';

import { calculateDuration, formatDateToFull } from '@/features/common/instructorForms/utils';
import { OrderDraftFormValues } from '@/features/common/order';
import {
  api,
  OrderAddClientRequest,
  OrderPreviewResponse,
  OrderResponse,
} from '@/shared/api/client';

import { getLabelLessonFormatter } from './helpers';

export type VenueFormState = {
  privacyPolicy: boolean;
  rulesCheck: boolean;
  clientName: string;
  clientPhone: string;
};

export const useVenueForm = (defaultPhone: string, defaultName: string, isAdmin: boolean) => {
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
    (formState.privacyPolicy || isAdmin) &&
    (formState.rulesCheck || isAdmin) &&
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

// Запрос на создание превью заказа

interface UseCreateOrderPreviewResult {
  createOrderPreview: (formData: OrderDraftFormValues) => Promise<void>;
  responseData?: OrderResponse;
  isLoading: boolean;
  error: Error | null;
  status: number;
  setStatus: (status: number) => void;
}

export const usePreviewOrder = (): UseCreateOrderPreviewResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [responseData, setResponseData] = useState<OrderResponse | undefined>({});
  const [error, setError] = useState<Error | null>(null);

  const createOrderPreview = useCallback(async (formData: Partial<OrderDraftFormValues>) => {
    if (
      !formData.instructorId ||
      !formData.lessons?.length ||
      !formData.lessons[0].sportId ||
      !formData.lessons[0].age ||
      !formData.lessons[0].clientsCount ||
      !formData.lessons[0].startDate ||
      !formData.lessons[0].endDate
    ) {
      throw new Error('Order form data is incomplete');
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await api.orders.createPreview({
        body: {
          instructorId: formData.instructorId,
          lessons: formData.lessons.map((lesson) => ({
            age: lesson.age!,
            clientsCount: lesson.clientsCount!,
            clientsNames: lesson.clientsNames ?? [],
            endDate: `${lesson.endDate!}.000Z`,
            sportId: lesson.sportId!,
            startDate: `${lesson.startDate!}.000Z`,
          })),
          meetingPlaceId: formData.meetingPlaceId !== 'none' ? formData.meetingPlaceId : null,
          resortId: formData.resortId,
        },
      });

      setResponseData(response.data);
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
    createOrderPreview,
    error,
    isLoading,
    responseData,
    setStatus,
    status,
  };
};

// Запрос на создание превью заказа

interface UseCreateOrderResult {
  createOrder: (formData: OrderDraftFormValues) => Promise<void>;
  status: number;
  isLoading: boolean;
  orderId: number;
  error: Error | null;
}

export const useCreateOrder = (): UseCreateOrderResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [orderId, setOrderId] = useState(0);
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
      setOrderId(response.data?.id ?? 0);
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
    orderId,
    status,
  };
};

// Детали заказа

interface UseOrderDetailsParams {
  responseData?: OrderPreviewResponse;
}

export function useOrderDetails({ responseData }: UseOrderDetailsParams) {
  const firstInstruction = responseData?.instructions?.[0];
  const firstLesson = firstInstruction?.lessons?.[0];

  // Безопасное извлечение данных с использованием useMemo для оптимизации
  const details = useMemo(() => {
    const clientName = firstInstruction?.clientsNames?.[0] || '';

    const meetingPlaceName = firstInstruction?.resort?.meetingPlace || '';
    const resortName = firstInstruction?.resort?.name || '';
    const sportName = firstInstruction?.sport?.name || '';

    const orderDate = firstLesson?.startDate ? formatDateToFull(firstLesson.startDate) : '';

    const orderStartDate = firstLesson?.startDate?.split('T')[1]?.slice(0, 5) || '';
    const orderEndDate = firstLesson?.endDate?.split('T')[1]?.slice(0, 5) || '';

    const totalPrice = responseData?.price;

    const orderDuration =
      firstLesson?.startDate && firstLesson?.endDate
        ? calculateDuration(firstLesson.startDate, firstLesson.endDate)
        : 0;

    // Подсчет общего количества уроков по всем инструктажам
    const totalLessons =
      responseData?.instructions?.reduce((total, instruction) => {
        return total + (instruction?.lessons?.length || 0);
      }, 0) || 0;

    const labelAmountOfLessons = getLabelLessonFormatter(totalLessons);

    return {
      clientName,
      instructorName: `${firstInstruction?.instructor?.firstName} ${firstInstruction?.instructor?.lastName}`,
      labelAmountOfLessons,
      meetingPlaceName,
      orderDate,
      orderDuration,
      orderEndDate,
      orderStartDate,
      resortName,
      sportName,
      totalInstructions: responseData?.instructions?.length || 0,
      totalPrice,
    };
  }, [responseData, firstInstruction, firstLesson]);

  return details;
}

// Добавление новых параметров пользователя к заказу

type UseAddClientToOrderResult = {
  addClient: (payload: OrderAddClientRequest) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
  status: number;
};

export const useAddClientToOrder = (): UseAddClientToOrderResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const addClient = useCallback(async (payload: OrderAddClientRequest) => {
    try {
      setIsLoading(true);
      setError(null);
      setStatus(0);

      const response = await api.orders.addClient({
        body: payload,
      });

      setStatus(response.response.status);
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    addClient,
    error,
    isLoading,
    status,
  };
};
