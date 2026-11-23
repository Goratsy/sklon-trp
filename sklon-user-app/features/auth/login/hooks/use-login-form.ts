import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import type { AuthMethod } from '@/shared/store/auth/types';

import { useAppStorage } from '@/shared/store/app';
import { useAuth } from '@/shared/store/auth';
import { normalizePhoneNumber } from '@/shared/store/auth/utils';

interface UseLoginFormReturn {
  email: string;
  password: string;
  phoneNumber: string;
  authMethod: AuthMethod;
  error: string | null;
  isLoading: boolean;
  handleEmailChange: (value: string) => void;
  handlePasswordChange: (value: string) => void;
  handlePhoneChange: (value: string) => void;
  handleAuthMethodChange: (method: AuthMethod) => void;
  handleErrorClose: () => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
}

/**
 * Хук для управления состоянием формы входа
 * @returns Объект с состоянием и обработчиками формы входа
 */
export function useLoginForm(): UseLoginFormReturn {
  const router = useRouter();
  const { getOrderDraft, setOrderDraft } = useAppStorage();

  const { isLoading, login, sendSmsCode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [authMethod, setAuthMethod] = useState<AuthMethod>('phone-sms');
  const [error, setError] = useState<string | null>(null);

  const handleEmailChange = (value: string): void => {
    setEmail(value);
    setError(null);
  };

  const handlePasswordChange = (value: string): void => {
    setPassword(value);
    setError(null);
  };

  const handlePhoneChange = (value: string): void => {
    setPhoneNumber(value);
    setError(null);
  };

  const handleAuthMethodChange = (method: AuthMethod): void => {
    setAuthMethod(method);
    setError(null);
  };

  const handleErrorClose = (): void => {
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError(null);

    try {
      // Для метода phone-sms создаем approval и редиректим на страницу ввода SMS кода
      if (authMethod === 'phone-sms') {
        // Валидация номера телефона для клиентов
        if (!phoneNumber || phoneNumber.trim() === '') {
          setError('Введите номер телефона');
          return;
        }

        const normalizedPhone = normalizePhoneNumber(phoneNumber);
        await sendSmsCode(normalizedPhone);

        // Проверяем, что approvalId действительно сохранился перед редиректом
        // Это гарантирует, что при переходе на страницу verify-phone approvalId уже будет в sessionStorage
        const approvalId = sessionStorage.getItem('phoneApprovalId');
        if (!approvalId) {
          setError('Не удалось создать подтверждение телефона. Попробуйте снова.');
          return;
        }

        // Редирект на страницу ввода SMS кода
        router.push(`/verify-phone?phone=${encodeURIComponent(normalizedPhone)}&mode=login`);
        return;
      }

      // Для метода phone-password (инструкторы/админы) проверяем email и пароль
      if (authMethod === 'phone-password') {
        if (!email || email.trim() === '') {
          setError('Введите email');
          return;
        }
        if (!password || password.trim() === '') {
          setError('Введите пароль');
          return;
        }

        const orderValues = getOrderDraft();
        const redirectURL = orderValues?.pendingRedirect;

        // Для метода phone-password (инструкторы/админы) используем стандартную логику входа
        await login(
          {
            email: email,
            method: authMethod,
            password,
          },
          redirectURL,
        );

        if (redirectURL) {
          setOrderDraft({ form: orderValues.form, shouldShowPreview: true });
        }
      }
    } catch (error_) {
      setError(
        error_ instanceof Error
          ? error_.message
          : 'Ошибка входа. Проверьте данные и попробуйте снова.',
      );
    }
  };

  return {
    authMethod,
    email,
    error,
    handleAuthMethodChange,
    handleEmailChange,
    handleErrorClose,
    handlePasswordChange,
    handlePhoneChange,
    handleSubmit,
    isLoading,
    password,
    phoneNumber,
  };
}
