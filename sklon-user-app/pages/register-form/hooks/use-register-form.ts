import { type FormEvent, useState } from "react";

import type { RegisterFormData } from "../types";

interface UseRegisterFormReturn {
  formData: RegisterFormData;
  handleChange: <K extends keyof RegisterFormData>(
    _field: K,
    _value: RegisterFormData[K]
  ) => void;
  handleSubmit: (_e: FormEvent<HTMLFormElement>) => void;
}

const initialFormData: RegisterFormData = {
  age: "",
  agreementPersonalData: false,
  agreementService: false,
  confirmPassword: "",
  email: "",
  firstName: "",
  gender: "",
  lastName: "",
  password: "",
  phoneNumber: "",
};

/**
 * Хук для управления состоянием формы регистрации
 * @returns Объект с состоянием и обработчиками формы регистрации
 */
export function useRegisterForm(): UseRegisterFormReturn {
  const [formData, setFormData] = useState<RegisterFormData>(initialFormData);

  const handleChange = <K extends keyof RegisterFormData>(
    field: K,
    value: RegisterFormData[K]
  ): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    // Здесь будет логика регистрации
    console.log("Register:", formData);
  };

  return {
    formData,
    handleChange,
    handleSubmit,
  };
}
