import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

import { useAuth } from '@/shared/store/auth';
import { normalizePhoneNumber } from '@/shared/store/auth/utils';

import type { RegisterFormData } from '../types';

interface UseRegisterFormReturn {
  formData: RegisterFormData;
  error: string | null;
  isLoading: boolean;
  handleChange: <K extends keyof RegisterFormData>(_field: K, _value: RegisterFormData[K]) => void;
  handleErrorClose: () => void;
  handleSubmit: (_e: FormEvent<HTMLFormElement>) => Promise<void>;
}

const initialFormData: RegisterFormData = {
  age: '',
  agreementPersonalData: false,
  agreementService: false,
  confirmPassword: '',
  email: '',
  fullName: '',
  gender: '',
  password: '',
  phoneNumber: '',
};

/**
 * Хук для управления состоянием формы регистрации
 * @returns Объект с состоянием и обработчиками формы регистрации
 */
export function useRegisterForm(): UseRegisterFormReturn {
  const router = useRouter();
  const { sendSmsCode } = useAuth();
  const [formData, setFormData] = useState<RegisterFormData>(initialFormData);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = <K extends keyof RegisterFormData>(
    field: K,
    value: RegisterFormData[K],
  ): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleErrorClose = (): void => {
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError(null);

    // Валидация обязательных полей
    if (!formData.fullName || formData.fullName.trim() === '') {
      setError('Введите ФИО');
      return;
    }

    if (!formData.email || formData.email.trim() === '') {
      setError('Введите электронную почту');
      return;
    }

    // Валидация формата email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('Неверный формат адреса электронной почты');
      return;
    }

    if (!formData.phoneNumber || formData.phoneNumber.trim() === '') {
      setError('Введите номер телефона');
      return;
    }

    if (!formData.agreementPersonalData) {
      setError('Необходимо подписать согласие на обработку персональных данных');
      return;
    }

    if (!formData.agreementService) {
      setError('Необходимо подписать согласие с условиями использования сервиса');
      return;
    }

    try {
      setIsLoading(true);

      // Нормализуем номер телефона
      const normalizedPhone = normalizePhoneNumber(formData.phoneNumber);

      // Разделяем ФИО на имя, фамилию и отчество для API
      const nameParts = formData.fullName
        .trim()
        .split(/\s+/)
        .filter((part) => part.length > 0);

      // Извлекаем имя: если 3+ слова - второе (Фамилия Имя Отчество), иначе первое
      let firstName = '';
      if (nameParts.length >= 3) {
        // Формат: Фамилия Имя Отчество
        firstName = nameParts[1] || '';
      } else if (nameParts.length > 0) {
        // Одно или два слова - первое слово это имя
        firstName = nameParts[0] || '';
      }

      // Проверяем, что имя не пустое
      const trimmedFirstName = firstName.trim();
      if (!trimmedFirstName) {
        setError('Не удалось определить имя из ФИО. Пожалуйста, введите полное ФИО.');
        setIsLoading(false);
        return;
      }

      // Проверяем, что email не пустой
      const trimmedEmail = formData.email.trim();
      if (!trimmedEmail) {
        setError('Введите электронную почту');
        setIsLoading(false);
        return;
      }

      // Сохраняем данные регистрации в sessionStorage для использования на странице подтверждения
      const registerData = {
        age: formData.age || undefined,
        email: trimmedEmail,
        fullName: formData.fullName.trim(),
        gender: formData.gender || undefined,
      };

      sessionStorage.setItem('registerData', JSON.stringify(registerData));

      // Отправляем SMS код с данными для регистрации
      await sendSmsCode(normalizedPhone, {
        email: trimmedEmail,
        firstName: trimmedFirstName,
      });

      // Проверяем, что approvalId действительно сохранился перед редиректом
      // Это гарантирует, что при переходе на страницу verify-phone approvalId уже будет в sessionStorage
      const approvalId = sessionStorage.getItem('phoneApprovalId');
      if (!approvalId) {
        setError('Не удалось создать подтверждение телефона. Попробуйте снова.');
        setIsLoading(false);
        return;
      }

      // Редиректим на страницу ввода SMS кода только после успешной отправки SMS
      router.push(`/verify-phone?phone=${encodeURIComponent(normalizedPhone)}&mode=register`);
    } catch (error_) {
      setError(
        error_ instanceof Error
          ? error_.message
          : 'Ошибка отправки SMS кода. Проверьте данные и попробуйте снова.',
      );
      setIsLoading(false);
    }
  };

  return {
    error,
    formData,
    handleChange,
    handleErrorClose,
    handleSubmit,
    isLoading,
  };
}
