import { useCallback, useMemo, useState } from 'react';

import { calculateDuration, formatDateToFull } from '@/features/common/instructorForms/utils';
import { OrderDraftFormValues } from '@/features/common/order';
import {
  api,
  HttpValidationProblemDetails,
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

type BadResponseData = HttpValidationProblemDetails | string | undefined;
type SuccessResponseData = OrderResponse | undefined;

interface UseCreateOrderPreviewResult {
  createOrderPreview: (formData: OrderDraftFormValues) => Promise<void>;
  responseData: SuccessResponseData;
  isLoading: boolean;
  error: Error | null;
  status: number;
  setStatus: (status: number) => void;
  badResponseData: BadResponseData;
}

export const usePreviewOrder = (): UseCreateOrderPreviewResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [responseData, setResponseData] = useState<SuccessResponseData>(undefined);
  const [badResponseData, setBadResponseData] = useState<BadResponseData>(undefined);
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

      setStatus(response.response.status);

      const isSuccessResponse = response.response.ok;
      if (isSuccessResponse) {
        setResponseData(response.data);
      } else {
        setBadResponseData(response.error);
      }
    } catch (error_) {
      setError(error_ as Error);
      setStatus(400);
      throw error_;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    badResponseData,
    createOrderPreview,
    error,
    isLoading,
    responseData,
    setStatus,
    status,
  };
};

// Запрос на создание заказа

interface UseCreateOrderResult {
  createOrder: (formData: OrderDraftFormValues) => Promise<void>;
  status: number;
  isLoading: boolean;
  orderId: number;
  error: Error | null;
  badResponseData: BadResponseData;
}

export const useCreateOrder = (): UseCreateOrderResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [badResponseData, setBadResponseData] = useState<BadResponseData>(undefined);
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

      const lessons = formData.lessons!.map((lesson) => ({
        age: lesson.age!,
        clientsCount: lesson.clientsCount!,
        endDate: `${lesson.endDate!}.000Z`,
        sportId: lesson.sportId!,
        startDate: `${lesson.startDate!}.000Z`,
      }));

      const body: Record<string, unknown> = {
        instructorId: formData.instructorId,
        lessons,
        resortId: formData.resortId,
      };

      const response = await api.orders.create({ body });

      setStatus(response.response.status);
      setOrderId(response.data?.id ?? 0);

      const isSuccessResponse = response.response.ok;
      if (!isSuccessResponse) {
        setBadResponseData(response.error);
      }
    } catch (error_) {
      setError(error_ as Error);
      setStatus(400);
      throw error_;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    badResponseData,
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
    const meetingPlaceName = firstInstruction?.resort?.meetingPlace || 'Не указано';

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
