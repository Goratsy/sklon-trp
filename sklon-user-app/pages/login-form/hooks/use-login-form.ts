import { type FormEvent, useState } from 'react';

interface UseLoginFormReturn {
  email: string;
  password: string;
  handleEmailChange: (value: string) => void;
  handlePasswordChange: (value: string) => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

/**
 * Хук для управления состоянием формы входа
 * @returns Объект с состоянием и обработчиками формы входа
 */
export function useLoginForm(): UseLoginFormReturn {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleEmailChange = (value: string): void => {
    setEmail(value);
  };

  const handlePasswordChange = (value: string): void => {
    setPassword(value);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    // Здесь будет логика входа
    console.log('Login:', { email, password });
  };

  return {
    email,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
    password,
  };
}
