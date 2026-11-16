import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useState } from 'react';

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

  // Автоматически запрашиваем отправку SMS при загрузке страницы только для регистрации
  // Для входа (login) бэкенд отправляет SMS автоматически при попытке входа, не вызываем sendSmsCode
  // При автоматической отправке не показываем ошибки (showErrors = false)
  useEffect(() => {
    if (phoneNumber && mode === 'register') {
      void handleSendSms(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneNumber, mode]);

  /**
   * Запрашивает повторную отправку SMS кода на бэкенде
   * Для режима login вызываем login API с пустым кодом, чтобы бэкенд отправил SMS
   * Для режима регистрации используем sendSmsCode
   * @param showErrors - Показывать ли ошибки (false для автоматической отправки при загрузке)
   */
  const handleSendSms = async (showErrors = true): Promise<void> => {
    if (!phoneNumber) {
      return;
    }

    setIsSendingSms(true);
    if (showErrors) {
      setError(null);
    }

    try {
      const normalizedPhone = normalizePhoneNumber(phoneNumber);

      if (mode === 'login') {
        // Для режима login вызываем login API с пустым кодом
        // Бэкенд должен отправить SMS автоматически
        try {
          await login({
            method: 'phone-sms',
            phoneNumber: normalizedPhone,
            smsCode: '', // Пустой код, чтобы бэкенд отправил SMS
          });
        } catch (loginError) {
          // Ожидаем ошибку, так как код пустой, но SMS должен быть отправлен
          const errorMessage = loginError instanceof Error ? loginError.message : '';

          // Если ошибка связана с отсутствием кода/пароля, это нормально - SMS отправлен
          if (
            showErrors &&
            !errorMessage.includes('код') &&
            !errorMessage.includes('SMS') &&
            !errorMessage.includes('пароль') &&
            !errorMessage.includes('Password')
          ) {
            // Если другая ошибка, показываем её только если showErrors = true
            setError(errorMessage || 'Не удалось отправить SMS код. Попробуйте снова.');
          }
        }
      } else {
        // Для режима регистрации используем стандартный sendSmsCode
        await sendSmsCode(normalizedPhone);
      }
    } catch (error_) {
      // Показываем ошибку только если это явный запрос пользователя
      if (showErrors) {
        setError(
          error_ instanceof Error
            ? error_.message
            : 'Не удалось отправить SMS код. Попробуйте снова.',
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

        // Используем SMS код как пароль для регистрации (временно, пока не будет отдельного API)
        await register({
          age: registerData.age || undefined,
          confirmPassword: code,
          email: registerData.email.trim(),
          firstName: firstName.trim(),
          gender: registerData.gender || undefined,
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
    await handleSendSms(true);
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
