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
  firstName: '',
  gender: '',
  lastName: '',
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
      await register({
        age: formData.age,
        confirmPassword: formData.confirmPassword,
        email: formData.email,
        firstName: formData.firstName,
        gender: formData.gender,
        lastName: formData.lastName,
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
