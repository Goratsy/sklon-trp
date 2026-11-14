'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import OtpInput from 'react-otp-input';

import { Button } from '@/shared/ui/button/button';
import { Typography } from '@/shared/ui/typography/typography';

import { useVerifyPhone } from './hooks/use-verify-phone';

/**
 * Компонент формы подтверждения номера телефона
 * @returns JSX элемент с формой подтверждения SMS кода
 */
export function VerifyPhoneForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phoneNumber = searchParams.get('phone') || '';
  const maskedPhone = phoneNumber ? `+7******${phoneNumber.slice(-4)}` : '+7**********';

  const [otp, setOtp] = useState('');
  const { error, handleResend, handleVerify, isLoading, isSendingSms } =
    useVerifyPhone(phoneNumber);

  // Валидация SMS кода на фронтенде: только цифры, длина 6
  const handleOtpChange = (value: string): void => {
    // Разрешаем только цифры
    const digitsOnly = value.replaceAll(/\D/g, '');
    // Ограничиваем длину до 6 символов
    const limitedValue = digitsOnly.slice(0, 6);
    setOtp(limitedValue);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    // Валидация на фронтенде
    if (otp.length !== 6) {
      return;
    }

    // Проверяем, что код состоит только из цифр
    if (!/^\d{6}$/.test(otp)) {
      return;
    }

    await handleVerify(otp);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <button
            className="mb-4 flex items-center text-[hsl(var(--button-primary))] hover:underline"
            onClick={() => router.back()}
            type="button"
          >
            <svg
              className="mr-2 h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Назад
          </button>
          <Typography className="text-4xl font-bold mb-8 sm:text-5xl" color="orange" variant="h2">
            Подтвердите номер телефона
          </Typography>
          <Typography className="text-sm text-gray-600 dark:text-gray-400" variant="p">
            Для подтверждения номера телефона {maskedPhone} введите 6-значный код подтверждения
          </Typography>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="flex justify-center">
            <OtpInput
              containerStyle="flex gap-3"
              inputStyle="!w-14 !h-14 rounded-lg border-2 border-purple-400 bg-white text-center text-xl font-semibold text-gray-900 focus:border-[hsl(var(--button-primary))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--button-primary))] focus:ring-offset-2"
              inputType="number"
              numInputs={6}
              onChange={handleOtpChange}
              renderInput={(props) => <input {...props} inputMode="numeric" pattern="[0-9]*" />}
              value={otp}
            />
          </div>

          {/* Отображение ошибок */}
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <Button
            className="w-full"
            disabled={isLoading || otp.length !== 6}
            size="lg"
            type="submit"
            variant="confirm"
          >
            {isLoading ? 'Проверка...' : 'Подтвердить'}
          </Button>
        </form>

        <div className="text-center">
          <button
            className="text-[hsl(var(--button-primary))] text-sm hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSendingSms}
            onClick={handleResend}
            type="button"
          >
            {isSendingSms ? 'Отправка...' : 'Отправить еще раз'}
          </button>
        </div>
      </div>
    </div>
  );
}
