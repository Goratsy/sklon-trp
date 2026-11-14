import { type FormEvent, useState } from 'react';

import { useAuth } from '@/shared/auth';

import type { RegisterFormData } from '../types';

interface UseRegisterFormReturn {
  formData: RegisterFormData;
  error: string | null;
  isLoading: boolean;
  handleChange: <K extends keyof RegisterFormData>(_field: K, _value: RegisterFormData[K]) => void;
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
  const { isLoading, register } = useAuth();
  const [formData, setFormData] = useState<RegisterFormData>(initialFormData);
  const [error, setError] = useState<string | null>(null);

  const handleChange = <K extends keyof RegisterFormData>(
    field: K,
    value: RegisterFormData[K],
  ): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError(null);

    try {
      // Разделяем ФИО на имя, фамилию и отчество для API
      const nameParts = formData.fullName
        .trim()
        .split(/\s+/)
        .filter((part) => part.length > 0);

      let firstName = '';
      let lastName = '';
      let middleName = '';

      if (nameParts.length === 1) {
        // Только одно слово - считаем именем
        firstName = nameParts[0] || '';
      } else if (nameParts.length === 2) {
        // Два слова - имя и фамилия
        firstName = nameParts[0] || '';
        lastName = nameParts[1] || '';
      } else if (nameParts.length >= 3) {
        // Три и более слов - фамилия, имя, отчество (остальное игнорируем)
        // В России обычно формат: Фамилия Имя Отчество
        lastName = nameParts[0] || '';
        firstName = nameParts[1] || '';
        middleName = nameParts.slice(2).join(' ') || '';
      }

      await register({
        age: formData.age,
        confirmPassword: formData.confirmPassword,
        email: formData.email,
        firstName: firstName.trim(),
        gender: formData.gender,
        lastName: lastName.trim() || undefined,
        middleName: middleName.trim() || undefined,
        password: formData.password,
        phoneNumber: formData.phoneNumber,
      });
    } catch (error_) {
      setError(
        error_ instanceof Error
          ? error_.message
          : 'Ошибка регистрации. Проверьте данные и попробуйте снова.',
      );
    }
  };

  return {
    error,
    formData,
    handleChange,
    handleSubmit,
    isLoading,
  };
}
