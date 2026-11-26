'use client';

import { useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';

import { AuthError } from '@/shared/store/auth';
import { BackLink } from '@/shared/ui/backButton/back-button';
import { Button } from '@/shared/ui/button/button';
import { Typography } from '@/shared/ui/typography/typography';

import { useVerifyPhone } from './hooks/use-verify-phone';
import { OtpInputs } from './otp-inputs';

/**
 * Форма подтверждения номера телефона
 */
export function VerifyPhoneForm() {
  const searchParams = useSearchParams();
  const phoneNumber = searchParams.get('phone') || '';
  const flow = (searchParams.get('mode') || 'login') as 'login' | 'register';

  const maskedPhone = phoneNumber
    ? `+7******${phoneNumber.slice(-4, -2)}-${phoneNumber.slice(-2)}`
    : '+7**********';

  const [otp, setOtp] = useState('');
  const isSubmittingRef = useRef(false);

  const {
    canVerify,
    error,
    handleResend,
    handleReturnToLogin,
    handleVerify,
    isLoading,
    isSendingSms,
    showReturnToLogin,
  } = useVerifyPhone(phoneNumber, flow);

  /**
   * Обработчик подтверждения кода
   */
  const handleConfirm = async (): Promise<void> => {
    // Защита от повторных вызовов
    if (isSubmittingRef.current || isLoading || !canVerify) {
      return;
    }

    // Валидация
    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      return;
    }

    // Устанавливаем флаг
    isSubmittingRef.current = true;

    try {
      await handleVerify(otp);
      // После успешной авторизации/регистрации очищаем OTP
      // Редирект произойдет автоматически через router.push в context
      setOtp('');
    } catch {
      // Ошибка уже обработана в handleVerify
      // Не сбрасываем OTP, чтобы пользователь мог исправить
    } finally {
      isSubmittingRef.current = false;
    }
  };

  /**
   * Обработчик повторной отправки
   */
  const handleResendClick = async (): Promise<void> => {
    setOtp('');
    await handleResend();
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
              {showReturnToLogin ? (
                <>
                  <div className="text-center">
                    <Typography
                      className="text-2xl regular sm:text-2xl mb-6"
                      color="orange"
                      variant="h2"
                    >
                      Вход не выполнен
                    </Typography>
                  </div>
                  <AuthError error={error} />
                  <div className="flex justify-center">
                    <Button
                      className="w-full max-w-[200px]"
                      onClick={handleReturnToLogin}
                      size="sm"
                      variant="default"
                    >
                      Вернуться назад
                    </Button>
                  </div>
                </>
              ) : (
                <>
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

              <form
                className="space-y-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleConfirm();
                }}
              >
                <div className="flex justify-center">
                  <OtpInputs length={6} onChange={setOtp} value={otp} />
                </div>

                <AuthError error={error} />

                {/* Кнопка подтверждения */}
                <div className="flex justify-center">
                  <Button
                    className="w-full max-w-[200px]"
                    disabled={
                      otp.length !== 6 ||
                      !/^\d{6}$/.test(otp) ||
                      !canVerify ||
                      isLoading ||
                      isSubmittingRef.current
                    }
                    size="sm"
                    type="submit"
                    variant="confirm"
                  >
                    {isLoading ? 'Проверка...' : 'Подтвердить'}
                  </Button>
                </div>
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
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
