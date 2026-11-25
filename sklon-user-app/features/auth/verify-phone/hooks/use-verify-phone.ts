import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { api } from '@/shared/api/client';
import { useAppStorage } from '@/shared/store/app';
import { useAuth } from '@/shared/store/auth';
import { normalizePhoneNumber } from '@/shared/store/auth/utils';

const PHONE_ALREADY_APPROVED_CODE = 'phone_already_approved';
const STORAGE_KEYS = {
  phoneApprovalId: 'phoneApprovalId',
  phoneApprovalIdCreatedAt: 'phoneApprovalIdCreatedAt',
  phoneWasConfirmed: 'phoneWasConfirmed',
} as const;

function clearPhoneApprovalStorage(): void {
  sessionStorage.removeItem(STORAGE_KEYS.phoneApprovalId);
  sessionStorage.removeItem(STORAGE_KEYS.phoneApprovalIdCreatedAt);
  sessionStorage.removeItem(STORAGE_KEYS.phoneWasConfirmed);
}

interface UseVerifyPhoneReturn {
  canVerify: boolean;
  error: string | null;
  isLoading: boolean;
  isSendingSms: boolean;
  handleErrorClose: () => void;
  handleResend: () => Promise<void>;
  handleReturnToLogin: () => void;
  handleVerify: (code: string) => Promise<void>;
  /** Показывать только ошибку и кнопку «Вернуться» (например, пользователь не найден) */
  showReturnToLogin: boolean;
}

export function useVerifyPhone(
  phoneNumber: string,
  flow: 'login' | 'register' = 'login',
): UseVerifyPhoneReturn {
  const router = useRouter();
  const { getOrderDraft, setOrderDraft } = useAppStorage();

  const { login, register } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [showReturnToLogin, setShowReturnToLogin] = useState(false);

  // Один ref для защиты от всех повторных операций
  const isProcessingRef = useRef(false);
  // Ref для отслеживания последнего отправленного кода, чтобы не отправлять дважды
  const lastSubmittedCodeRef = useRef<string | null>(null);

  // Проверяем наличие approvalId при монтировании
  useEffect(() => {
    const approvalId = sessionStorage.getItem(STORAGE_KEYS.phoneApprovalId);
    if (!approvalId && phoneNumber) {
      console.warn('[VerifyPhone] ApprovalId не найден в sessionStorage');
    }
  }, [phoneNumber]);

  /**
   * Создает новое подтверждение телефона
   */
  const createApproval = async (): Promise<string | null> => {
    if (!phoneNumber || isProcessingRef.current) {
      return null;
    }

    isProcessingRef.current = true;
    setIsSendingSms(true);
    setError(null);

    try {
      const normalizedPhone = normalizePhoneNumber(phoneNumber);

      const result = await api.auth.phoneApprovals.create({
        body: {
          phoneNumber: normalizedPhone,
        },
      });

      if ('error' in result && result.error) {
        const errorData = result.error;
        let errorMessage = 'Не удалось создать подтверждение телефона';

        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData && typeof errorData === 'object') {
          const errorObj = errorData as Record<string, unknown>;
          if (errorObj.errorCode === PHONE_ALREADY_APPROVED_CODE) {
            // Телефон уже подтверждён в этой сессии — перенаправляем на вход
            clearPhoneApprovalStorage();
            router.push('/login');
            return null;
          }
          if ('detail' in errorObj && errorObj.detail) {
            errorMessage = String(errorObj.detail);
          } else if ('message' in errorObj && errorObj.message) {
            errorMessage = String(errorObj.message);
          }
        }
        setError(errorMessage);
        return null;
      }

      const approvalIdValue = 'data' in result ? result.data : null;
      if (approvalIdValue && typeof approvalIdValue === 'string') {
        sessionStorage.setItem(STORAGE_KEYS.phoneApprovalId, approvalIdValue);
        sessionStorage.setItem(STORAGE_KEYS.phoneApprovalIdCreatedAt, Date.now().toString());
        // Сбрасываем последний отправленный код при создании нового approvalId
        lastSubmittedCodeRef.current = null;
        return approvalIdValue;
      }

      setError('Не удалось получить ID подтверждения телефона');
      return null;
    } catch (error_) {
      const errorMessage =
        error_ instanceof Error
          ? error_.message
          : 'Не удалось создать подтверждение телефона. Попробуйте снова.';
      setError(errorMessage);
      return null;
    } finally {
      setIsSendingSms(false);
      isProcessingRef.current = false;
    }
  };

  /**
   * Подтверждает телефон и выполняет вход/регистрацию
   */
  const handleVerify = async (code: string): Promise<void> => {
    // Защита от повторных вызовов
    if (isProcessingRef.current) {
      return;
    }

    // Валидация
    if (!phoneNumber) {
      setError('Номер телефона не указан');
      return;
    }

    if (!code || code.length !== 6 || !/^\d{6}$/.test(code)) {
      setError('Введите 6-значный код');
      return;
    }

    // Проверка: не отправляем тот же код дважды
    if (lastSubmittedCodeRef.current === code) {
      return;
    }

    // Устанавливаем флаг обработки
    isProcessingRef.current = true;
    setIsLoading(true);
    setError(null);
    lastSubmittedCodeRef.current = code; // Сохраняем код перед отправкой

    try {
      // Получаем approvalId
      const approvalId = sessionStorage.getItem(STORAGE_KEYS.phoneApprovalId);
      if (!approvalId) {
        setError('ID подтверждения не найден. Пожалуйста, запросите код повторно.');
        lastSubmittedCodeRef.current = null; // Сбрасываем при ошибке
        return;
      }

      const normalizedPhone = normalizePhoneNumber(phoneNumber);
      const approvalCode = Number.parseInt(code, 10);

      // Валидация кода
      if (Number.isNaN(approvalCode) || approvalCode <= 0) {
        setError('Неверный код подтверждения');
        lastSubmittedCodeRef.current = null;
        return;
      }

      // Проверяем время создания approvalId - минимальная задержка 3 секунды
      // Это необходимо, так как бэкенд требует время на обработку approvalId
      const createdAtStr = sessionStorage.getItem(STORAGE_KEYS.phoneApprovalIdCreatedAt);
      if (createdAtStr) {
        const createdAt = Number.parseInt(createdAtStr, 10);
        const timeSinceCreation = Date.now() - createdAt;

        // Увеличиваем минимальную задержку до 3 секунд для стабильности
        if (timeSinceCreation < 3000) {
          const waitTime = 3000 - timeSinceCreation;

          if (process.env.NODE_ENV === 'development') {
            console.log(
              `[VerifyPhone] Ожидание ${waitTime}ms перед отправкой (с момента создания прошло ${timeSinceCreation}ms)`,
            );
          }

          await new Promise((resolve) => {
            setTimeout(resolve, waitTime);
          });

          // Проверяем approvalId после ожидания
          const approvalIdAfterWait = sessionStorage.getItem(STORAGE_KEYS.phoneApprovalId);
          if (!approvalIdAfterWait || approvalIdAfterWait !== approvalId) {
            setError('ID подтверждения изменен. Пожалуйста, запросите код повторно.');
            lastSubmittedCodeRef.current = null;
            return;
          }
        }
      }

      // Отправляем запрос на подтверждение с retry механизмом
      // Логирование для отладки (только в development)
      if (process.env.NODE_ENV === 'development') {
        const createdAtStr = sessionStorage.getItem(STORAGE_KEYS.phoneApprovalIdCreatedAt);
        const timeSinceCreation = createdAtStr
          ? Date.now() - Number.parseInt(createdAtStr, 10)
          : null;

        console.log('[VerifyPhone] Отправка approve запроса:', {
          approvalCode,
          approvalId,
          codeLength: code.length,
          codeValue: code,
          phoneNumber: normalizedPhone,
          timeSinceCreation: timeSinceCreation ? `${timeSinceCreation}ms` : 'unknown',
        });
      }

      // Retry механизм для обработки race condition на бэкенде
      // Максимум 2 попытки (1 основная + 1 повторная), чтобы не делать слишком много запросов
      type ApproveResult = Awaited<ReturnType<typeof api.auth.phoneApprovals.approve>>;

      const approveWithRetry = async (
        attempt = 1,
        maxAttempts = 2, // Уменьшено с 3 до 2 попыток
      ): Promise<ApproveResult> => {
        try {
          const result = await api.auth.phoneApprovals.approve({
            body: {
              approvalCode,
              approvalId,
              phoneNumber: normalizedPhone,
            },
          });

          // Проверяем на успешный ответ (200 или 204)
          const isSuccess =
            ('response' in result && result.response.ok) ||
            ('data' in result && result.data !== null && result.data !== undefined);

          if (isSuccess) {
            // Успешный ответ - возвращаем сразу, не делаем retry
            return result;
          }

          // Проверяем на ошибку 500 в ответе
          const hasResponseError =
            'response' in result && !result.response.ok && result.response.status === 500;
          let hasErrorStatus500 = false;
          if ('error' in result && result.error) {
            const error = result.error;
            if (typeof error === 'object' && error !== null && 'status' in error) {
              const errorObj = error as Record<string, unknown>;
              if (typeof errorObj.status === 'number' && errorObj.status === 500) {
                hasErrorStatus500 = true;
              }
            }
          }
          const is500Error = hasResponseError || hasErrorStatus500;

          if (is500Error) {
            throw new Error('Server error 500');
          }

          // Другие ошибки не ретраим
          return result;
        } catch (error) {
          // Повторяем только при ошибке 500 и если не превышен лимит попыток
          if (
            attempt < maxAttempts &&
            error instanceof Error &&
            error.message === 'Server error 500'
          ) {
            const waitTime = 1500; // Фиксированная задержка 1.5 секунды вместо экспоненциальной

            if (process.env.NODE_ENV === 'development') {
              console.log(
                `[VerifyPhone] Попытка ${attempt} не удалась (500). Повтор через ${waitTime}ms (попытка ${attempt + 1}/${maxAttempts})`,
              );
            }
            await new Promise((resolve) => {
              setTimeout(resolve, waitTime);
            });

            // Проверяем, что approvalId не изменился
            const currentApprovalId = sessionStorage.getItem(STORAGE_KEYS.phoneApprovalId);
            if (!currentApprovalId || currentApprovalId !== approvalId) {
              throw new Error('ApprovalId changed during retry');
            }

            return approveWithRetry(attempt + 1, maxAttempts);
          }
          throw error;
        }
      };

      const approveResult = await approveWithRetry();

      // Обработка ошибок approve
      if ('error' in approveResult && approveResult.error) {
        const errorData = approveResult.error;
        let errorMessage = 'Код введен неверно';

        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData && typeof errorData === 'object') {
          const errorObj = errorData as Record<string, unknown>;
          if (errorObj.errorCode === PHONE_ALREADY_APPROVED_CODE) {
            lastSubmittedCodeRef.current = null;
            clearPhoneApprovalStorage();
            router.push('/login');
            return;
          }
          if ('detail' in errorObj && errorObj.detail) {
            errorMessage = String(errorObj.detail);
          } else if ('message' in errorObj && errorObj.message) {
            errorMessage = String(errorObj.message);
          }
        }

        // При ошибке сбрасываем последний отправленный код, чтобы можно было попробовать снова
        lastSubmittedCodeRef.current = null;
        setError(errorMessage);
        return;
      }

      if ('response' in approveResult && !approveResult.response.ok) {
        const status = approveResult.response.status;
        let errorMessage = 'Код введен неверно';

        if (status === 403) {
          try {
            const text = await approveResult.response.clone().text();
            if (text) {
              const json = JSON.parse(text) as Record<string, unknown>;
              if (json.errorCode === PHONE_ALREADY_APPROVED_CODE) {
                lastSubmittedCodeRef.current = null;
                clearPhoneApprovalStorage();
                router.push('/login');
                return;
              }
              if (json.detail) errorMessage = String(json.detail);
              else if (json.title) errorMessage = String(json.title);
            }
          } catch {
            // игнорируем
          }
        } else if (status >= 500) {
          try {
            const text = await approveResult.response.clone().text();
            if (text) {
              const json = JSON.parse(text);
              if (json.detail) {
                errorMessage = String(json.detail);
              } else if (json.title) {
                errorMessage = String(json.title);
              } else if (json.message) {
                errorMessage = String(json.message);
              }
            }
          } catch {
            // Игнорируем ошибки парсинга
          }

          errorMessage =
            errorMessage.toLowerCase().includes('неверный код') ||
            errorMessage.toLowerCase().includes('неправильный код')
              ? 'Код введен неверно'
              : 'Ошибка сервера. Попробуйте позже.';
        } else if (status === 404) {
          errorMessage = 'Код подтверждения не найден или истек. Запросите новый код.';
        }

        // При ошибке сбрасываем последний отправленный код
        lastSubmittedCodeRef.current = null;
        setError(errorMessage);
        return;
      }

      // Проверяем успешность approve
      const approveSuccessful =
        ('data' in approveResult &&
          approveResult.data !== null &&
          approveResult.data !== undefined) ||
        ('response' in approveResult && approveResult.response.ok);

      if (!approveSuccessful) {
        lastSubmittedCodeRef.current = null;
        setError('Ошибка подтверждения кода. Попробуйте снова.');
        return;
      }

      // Запоминаем, что телефон успешно подтверждён (для обработки phone_already_approved при повторной отправке кода)
      sessionStorage.setItem(STORAGE_KEYS.phoneWasConfirmed, '1');

      // После успешного approve выполняем вход/регистрацию
      if (flow === 'register') {
        // Добавляем небольшую задержку после approve для регистрации
        // Это дает бэкенду время обработать approve перед вызовом registerClient
        await new Promise((resolve) => {
          setTimeout(resolve, 500);
        });

        // Проверяем, что approvalId все еще существует после задержки
        const approvalIdAfterDelay = sessionStorage.getItem(STORAGE_KEYS.phoneApprovalId);
        if (!approvalIdAfterDelay || approvalIdAfterDelay !== approvalId) {
          lastSubmittedCodeRef.current = null;
          setError('ID подтверждения изменен. Пожалуйста, запросите код повторно.');
          return;
        }

        const registerDataStr = sessionStorage.getItem('registerData');
        if (!registerDataStr) {
          lastSubmittedCodeRef.current = null;
          setError('Данные регистрации не найдены. Пожалуйста, начните регистрацию заново.');
          return;
        }

        const registerData = JSON.parse(registerDataStr);

        if (!registerData.fullName?.trim()) {
          lastSubmittedCodeRef.current = null;
          setError('Данные регистрации неполные. Пожалуйста, начните регистрацию заново.');
          return;
        }

        // Разделяем ФИО
        const nameParts = registerData.fullName
          .trim()
          .split(/\s+/)
          .filter((part: string) => part.length > 0);

        let firstName = '';
        let lastName = '';
        let middleName = '';

        if (nameParts.length === 1) {
          firstName = nameParts[0] || '';
        } else if (nameParts.length === 2) {
          firstName = nameParts[0] || '';
          lastName = nameParts[1] || '';
        } else if (nameParts.length >= 3) {
          lastName = nameParts[0] || '';
          firstName = nameParts[1] || '';
          middleName = nameParts.slice(2).join(' ') || '';
        }

        if (!firstName.trim()) {
          lastSubmittedCodeRef.current = null;
          setError('Не удалось определить имя из ФИО. Пожалуйста, начните регистрацию заново.');
          return;
        }

        // Вызываем регистрацию - используем approvalId после задержки
        try {
          await register({
            age: registerData.age || undefined,
            approvalId: approvalIdAfterDelay, // Используем approvalId после проверки
            firstName: firstName.trim(),
            gender: registerData.gender || undefined,
            lastName: lastName.trim() || undefined,
            middleName: middleName.trim() || undefined,
            phoneNumber: normalizedPhone,
          });

          // Очищаем данные только после успешной регистрации
          sessionStorage.removeItem('registerData');
          sessionStorage.removeItem('phoneApprovalId');
          sessionStorage.removeItem('phoneApprovalIdCreatedAt');
          lastSubmittedCodeRef.current = null;
        } catch (registerError) {
          // При ошибке регистрации пробрасываем дальше для обработки в catch блоке
          throw registerError;
        }
      } else {
        // Вход
        try {
          const orderValues = getOrderDraft();
          const redirectURL = orderValues?.pendingRedirect;

          await login(
            {
              approvalId,
              method: 'phone-sms',
              phoneNumber: normalizedPhone,
              smsCode: code,
            },
            redirectURL,
          );

          if (redirectURL) {
            setOrderDraft({ form: orderValues.form, shouldShowPreview: true });
          }

          // Очищаем только после успешного входа
          clearPhoneApprovalStorage();
          lastSubmittedCodeRef.current = null;
        } catch (loginError) {
          // Пользователь не зарегистрирован — показываем ошибку и кнопку «Вернуться»
          const msg =
            loginError instanceof Error ? loginError.message : String(loginError);
          const isUserNotFound =
            msg.toLowerCase().includes('не найден') || msg.toLowerCase().includes('not found');
          if (isUserNotFound) {
            lastSubmittedCodeRef.current = null;
            setError(msg);
            setShowReturnToLogin(true);
            return;
          }
          throw loginError;
        }
      }
    } catch (error_) {
      const errorMessage = error_ instanceof Error ? error_.message : 'Ошибка подтверждения кода';
      const lowerErrorMessage = errorMessage.toLowerCase();

      // Сбрасываем последний отправленный код при ошибке
      lastSubmittedCodeRef.current = null;

      // Пользователь не найден (вход по незарегистрированному номеру) — показываем ошибку и кнопку «Вернуться»
      const isUserNotFound =
        lowerErrorMessage.includes('не найден') || lowerErrorMessage.includes('not found');
      if (isUserNotFound) {
        setError(errorMessage);
        setShowReturnToLogin(true);
        return;
      }

      // Проверяем тип ошибки для более точного сообщения
      const isCorsError =
        lowerErrorMessage.includes('cors') ||
        lowerErrorMessage.includes('blocked by cors') ||
        lowerErrorMessage.includes("no 'access-control-allow-origin'");

      const isNetworkError =
        lowerErrorMessage.includes('network') ||
        lowerErrorMessage.includes('сеть') ||
        lowerErrorMessage.includes('failed to fetch') ||
        lowerErrorMessage.includes('net::err_failed');

      if (isCorsError || isNetworkError) {
        // Для CORS/сетевых ошибок при регистрации показываем более понятное сообщение
        if (flow === 'register') {
          setError('Ошибка регистрации. Проверьте подключение к интернету или попробуйте позже.');
        } else {
          setError('Ошибка сети. Проверьте подключение к интернету.');
        }
      } else if (
        lowerErrorMessage.includes('500') ||
        lowerErrorMessage.includes('internal server error') ||
        lowerErrorMessage.includes('ошибка сервера') ||
        lowerErrorMessage.includes('server error')
      ) {
        // Для ошибок сервера
        if (flow === 'register') {
          setError('Ошибка регистрации на сервере. Попробуйте позже или обратитесь в поддержку.');
        } else {
          setError('Ошибка сервера. Попробуйте позже.');
        }
      } else if (
        lowerErrorMessage.includes('ошибка входа') ||
        lowerErrorMessage.includes('ошибка регистрации') ||
        lowerErrorMessage.includes('требуется подтверждение')
      ) {
        setError(errorMessage);
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
      isProcessingRef.current = false;
    }
  };

  /**
   * Повторная отправка SMS
   */
  const handleResend = async (): Promise<void> => {
    if (isProcessingRef.current || isSendingSms) {
      return;
    }
    // Сбрасываем последний отправленный код при повторной отправке
    lastSubmittedCodeRef.current = null;
    await createApproval();
  };

  const handleErrorClose = (): void => {
    setError(null);
  };

  const handleReturnToLogin = (): void => {
    clearPhoneApprovalStorage();
    router.push('/login');
  };

  return {
    canVerify: !isLoading && !isSendingSms,
    error,
    handleErrorClose,
    handleResend,
    handleReturnToLogin,
    handleVerify,
    isLoading,
    isSendingSms,
    showReturnToLogin,
  };
}
