import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useState } from 'react';

import { api } from '@/shared/api';
import { useAuth } from '@/shared/auth';
import { normalizePhoneNumber } from '@/shared/auth/utils';

interface UseVerifyPhoneReturn {
  error: string | null;
  isLoading: boolean;
  isSendingSms: boolean;
  handleErrorClose: () => void;
  handleResend: () => Promise<void>;
  handleVerify: (code: string) => Promise<void>;
}

export function useVerifyPhone(phoneNumber: string): UseVerifyPhoneReturn {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const { login, register, registerTemporary } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [approvalId, setApprovalId] = useState<string | null>(null);

  useEffect(() => {
    if (phoneNumber) {
      void handleCreateApproval(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneNumber]);

  const handleCreateApproval = async (showErrors = true): Promise<void> => {
    if (!phoneNumber) {
      return;
    }

    setIsSendingSms(true);
    if (showErrors) {
      setError(null);
    }

    try {
      const normalizedPhone = normalizePhoneNumber(phoneNumber);

      const result = await api.auth.phoneApprovals.create({
        body: {
          phoneNumber: normalizedPhone,
        },
      });

      if ('error' in result && result.error) {
        if (showErrors) {
          const errorMessage =
            result.error instanceof Error
              ? result.error.message
              : 'Не удалось создать подтверждение телефона. Попробуйте снова.';
          setError(errorMessage);
        }
        return;
      }

      // Сохраняем approvalId из ответа (это строка)
      const approvalIdValue = 'data' in result ? result.data : null;
      if (approvalIdValue && typeof approvalIdValue === 'string') {
        setApprovalId(approvalIdValue);
        // Сохраняем в sessionStorage для использования при регистрации/входе
        sessionStorage.setItem('phoneApprovalId', approvalIdValue);
      } else {
        if (showErrors) {
          setError('Не удалось получить ID подтверждения телефона');
        }
      }
    } catch (error_) {
      // Показываем ошибку только если это явный запрос пользователя
      if (showErrors) {
        setError(
          error_ instanceof Error
            ? error_.message
            : 'Не удалось создать подтверждение телефона. Попробуйте снова.',
        );
      }
    } finally {
      setIsSendingSms(false);
    }
  };

  const handleVerify = async (code: string): Promise<void> => {
    if (!phoneNumber) {
      setError('Номер телефона не указан');
      return;
    }

    // Валидация формата SMS кода на фронтенде
    if (code.length !== 6) {
      setError('Введите 6-значный код');
      return;
    }

    // Проверяем, что код состоит только из цифр
    if (!/^\d{6}$/.test(code)) {
      setError('Код должен состоять только из цифр');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const normalizedPhone = normalizePhoneNumber(phoneNumber);

      const currentApprovalId = approvalId || sessionStorage.getItem('phoneApprovalId');
      if (!currentApprovalId) {
        setError('ID подтверждения не найден. Пожалуйста, запросите код повторно.');
        setIsLoading(false);
        return;
      }

      const approvalCode = Number.parseInt(code, 10);
      if (Number.isNaN(approvalCode)) {
        setError('Неверный формат кода');
        setIsLoading(false);
        return;
      }

      const approveResult = await api.auth.phoneApprovals.approve({
        body: {
          approvalId: currentApprovalId,
          approvalCode: approvalCode,
          phoneNumber: normalizedPhone,
        },
      });

      if ('error' in approveResult && approveResult.error) {
        const errorData = approveResult.error;
        let errorMessage = 'Код введен неверно';

        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData && typeof errorData === 'object') {
          const errorObj = errorData as Record<string, unknown>;
          if ('detail' in errorObj && errorObj.detail) {
            errorMessage = String(errorObj.detail);
          } else if ('message' in errorObj && errorObj.message) {
            errorMessage = String(errorObj.message);
          }
        }

        setError(errorMessage);
        setIsLoading(false);
        return;
      }

      if ('response' in approveResult) {
        if (!approveResult.response.ok) {
          const status = approveResult.response.status;
          if (status === 404) {
            setError('Код подтверждения не найден или истек. Запросите новый код.');
          } else {
            setError('Ошибка подтверждения кода');
          }
          setIsLoading(false);
          return;
        }
      }

      // После успешного подтверждения используем approvalId для регистрации/входа
      if (mode === 'register') {
        // Режим регистрации - получаем данные из sessionStorage и завершаем регистрацию
        const registerDataStr = sessionStorage.getItem('registerData');
        if (!registerDataStr) {
          setError('Данные регистрации не найдены. Пожалуйста, начните регистрацию заново.');
          setIsLoading(false);
          return;
        }

        const registerData = JSON.parse(registerDataStr);

        // Валидация данных регистрации
        if (!registerData.email || !registerData.email.trim()) {
          setError('Электронная почта не указана. Пожалуйста, начните регистрацию заново.');
          setIsLoading(false);
          return;
        }

        if (!registerData.fullName || !registerData.fullName.trim()) {
          setError('ФИО не указано. Пожалуйста, начните регистрацию заново.');
          setIsLoading(false);
          return;
        }

        // Валидация формата email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(registerData.email.trim())) {
          setError(
            'Неверный формат адреса электронной почты. Пожалуйста, начните регистрацию заново.',
          );
          setIsLoading(false);
          return;
        }

        // Разделяем ФИО на имя, фамилию и отчество для API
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

        // Проверяем, что имя не пустое
        if (!firstName || !firstName.trim()) {
          setError('Не удалось определить имя из ФИО. Пожалуйста, начните регистрацию заново.');
          setIsLoading(false);
          return;
        }

        // Регистрируем с approvalId
        await register({
          age: registerData.age || undefined,
          email: registerData.email.trim(),
          firstName: firstName.trim(),
          gender: registerData.gender || undefined,
          lastName: lastName.trim() || undefined,
          middleName: middleName.trim() || undefined,
          phoneNumber: normalizedPhone,
          approvalId: currentApprovalId,
        });

        // Очищаем данные регистрации и approvalId
        sessionStorage.removeItem('registerData');
        sessionStorage.removeItem('phoneApprovalId');
        setApprovalId(null);
      } else {
        // Режим входа - используем loginClient с approvalId
        await login({
          method: 'phone-sms',
          phoneNumber: normalizedPhone,
          smsCode: code,
          approvalId: currentApprovalId,
        });

        sessionStorage.removeItem('phoneApprovalId');
        setApprovalId(null);
      }
    } catch (error_) {
      // Показываем понятное сообщение об ошибке
      const errorMessage = error_ instanceof Error ? error_.message : 'Ошибка подтверждения кода';

      // Если это ошибка валидации кода, показываем стандартное сообщение
      if (
        errorMessage.includes('код') ||
        errorMessage.includes('неверн') ||
        errorMessage.includes('неправильн') ||
        errorMessage.includes('invalid')
      ) {
        setError('Код введен неверно');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async (): Promise<void> => {
    // При явном запросе пользователя показываем ошибки
    await handleCreateApproval(true);
  };

  const handleErrorClose = (): void => {
    setError(null);
  };

  return {
    error,
    handleErrorClose,
    handleResend,
    handleVerify,
    isLoading,
    isSendingSms,
  };
}
