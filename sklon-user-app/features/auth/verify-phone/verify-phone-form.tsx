'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import OtpInput from 'react-otp-input';

import { AuthError } from '@/shared/auth';
import { BackLink } from '@/shared/ui/backButton/backButton';
import { Typography } from '@/shared/ui/typography/typography';

import { useVerifyPhone } from './hooks/use-verify-phone';

/**
 * Компонент формы подтверждения номера телефона
 * @returns JSX элемент с формой подтверждения SMS кода
 */
export function VerifyPhoneForm() {
  const searchParams = useSearchParams();
  const phoneNumber = searchParams.get('phone') || '';
  // Форматируем номер телефона как на макете: +7******56-58
  const maskedPhone = phoneNumber
    ? (() => {
        const lastFour = phoneNumber.slice(-4);
        const firstTwo = lastFour.slice(0, 2);
        const lastTwo = lastFour.slice(2);
        return `+7******${firstTwo}-${lastTwo}`;
      })()
    : '+7**********';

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

    // Автоматически отправляем код при вводе 6 цифр
    if (limitedValue.length === 6 && /^\d{6}$/.test(limitedValue)) {
      void handleVerify(limitedValue);
    }
  };

  // Обработчик повторной отправки SMS с очисткой введенного кода
  const handleResendClick = async (): Promise<void> => {
    setOtp(''); // Очищаем введенный код
    await handleResend(); // Отправляем запрос на SMS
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
    <div className="flex min-h-screen flex-col bg-background pb-24">
      <div className="flex flex-1 flex-col items-center px-4 pt-4">
        <div className="w-full max-w-maximum flex flex-col flex-1">
          <div className="flex items-center gap-4 mb-6 w-full">
            <BackLink />
            <div className="flex-1" />
            <div className="w-[60px]" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="w-full space-y-8">
              <div className="text-center">
                <Typography
                  className="text-2xl regular sm:text-2xl mb-6"
                  color="orange"
                  variant="h2"
                >
                  Подтвердите номер телефона
                </Typography>
                <div className="space-y-1 text-center">
                  <Typography className="text-sm" variant="p">
                    Для подтверждения
                  </Typography>
                  <Typography className="text-sm" variant="p">
                    номера телефона {maskedPhone}
                  </Typography>
                  <Typography className="text-sm" variant="p">
                    введите 6-значный код подтверждения
                  </Typography>
                  {process.env.NODE_ENV === 'development' && (
                    <Typography className="text-xs mt-2 text-gray-500" variant="p">
                      (Для тестирования используйте код: 123456)
                    </Typography>
                  )}
                </div>
              </div>

              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="flex justify-center">
                  <OtpInput
                    containerStyle="flex"
                    inputStyle="!w-12 !h-12 !rounded-full !border-0 !bg-transparent text-center !text-lg font-semibold !outline-none focus:!outline-none focus:!ring-0 focus:!border-0 focus:!bg-transparent relative"
                    inputType="text"
                    numInputs={6}
                    onChange={handleOtpChange}
                    renderInput={(props) => {
                      const inputValue = props.value as string;
                      const isFilled = Boolean(inputValue && inputValue.length > 0);
                      return (
                        <span className="relative inline-block w-12 h-12">
                          <input
                            {...props}
                            className={`${props.className || ''} absolute inset-0 !bg-transparent !border-0 !outline-none focus:!outline-none focus:!ring-0 focus:!border-0 focus:!bg-transparent ${
                              isFilled ? '!text-black !font-semibold z-10' : '!text-transparent z-0'
                            }`}
                            inputMode="numeric"
                            pattern="[0-9]*"
                            style={{
                              MozAppearance: 'textfield',
                              WebkitAppearance: 'none',
                            }}
                            type="text"
                          />
                          {!isFilled && (
                            <span
                              aria-hidden="true"
                              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-primary pointer-events-none z-10"
                            />
                          )}
                        </span>
                      );
                    }}
                    value={otp}
                  />
                </div>

                {/* Отображение ошибок */}
                <AuthError error={error} />
              </form>

              <div className="text-center">
                <button
                  className="text-sm text-link hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isSendingSms || isLoading}
                  onClick={handleResendClick}
                  type="button"
                >
                  {isSendingSms ? 'Отправка...' : 'Отправить еще раз'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
