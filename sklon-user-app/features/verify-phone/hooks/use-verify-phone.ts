import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useState } from 'react';

import { useAuth } from '@/shared/auth';
import { normalizePhoneNumber } from '@/shared/auth/utils';

interface UseVerifyPhoneReturn {
  error: string | null;
  isLoading: boolean;
  isSendingSms: boolean;
  handleResend: () => Promise<void>;
  handleVerify: (code: string) => Promise<void>;
}

/**
 * Хук для управления подтверждением номера телефона через SMS код
 * @param phoneNumber - Номер телефона для подтверждения
 * @returns Объект с состоянием и обработчиками подтверждения
 */
export function useVerifyPhone(phoneNumber: string): UseVerifyPhoneReturn {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode'); // 'register' или 'login'
  const { login, register, sendSmsCode } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);

  // Автоматически запрашиваем отправку SMS при загрузке страницы
  useEffect(() => {
    if (phoneNumber) {
      void handleSendSms();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneNumber]);

  /**
   * Запрашивает отправку SMS кода на бэкенде
   */
  const handleSendSms = async (): Promise<void> => {
    if (!phoneNumber) {
      return;
    }

    setIsSendingSms(true);
    setError(null);

    try {
      const normalizedPhone = normalizePhoneNumber(phoneNumber);
      await sendSmsCode(normalizedPhone);
    } catch (error_) {
      setError(
        error_ instanceof Error
          ? error_.message
          : 'Не удалось отправить SMS код. Попробуйте снова.',
      );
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

      if (mode === 'register') {
        // Режим регистрации - получаем данные из sessionStorage и завершаем регистрацию
        const registerDataStr = sessionStorage.getItem('registerData');
        if (!registerDataStr) {
          setError('Данные регистрации не найдены. Пожалуйста, начните регистрацию заново.');
          setIsLoading(false);
          return;
        }

        const registerData = JSON.parse(registerDataStr);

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

        // Используем SMS код как пароль для регистрации (временно, пока не будет отдельного API)
        await register({
          age: registerData.age,
          confirmPassword: code,
          email: registerData.email,
          firstName: firstName.trim(),
          gender: registerData.gender,
          lastName: lastName.trim() || undefined,
          middleName: middleName.trim() || undefined,
          password: code,
          phoneNumber: normalizedPhone,
        });

        // Очищаем данные регистрации
        sessionStorage.removeItem('registerData');
      } else {
        // Режим входа - используем SMS код для входа
        await login({
          method: 'phone-sms',
          phoneNumber: normalizedPhone,
          smsCode: code,
        });
      }
      // После успешного входа/регистрации редирект произойдет автоматически в контексте авторизации
    } catch (error_) {
      setError(
        error_ instanceof Error ? error_.message : 'Неверный код подтверждения. Попробуйте снова.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async (): Promise<void> => {
    await handleSendSms();
  };

  return {
    error,
    handleResend,
    handleVerify,
    isLoading,
    isSendingSms,
  };
}
