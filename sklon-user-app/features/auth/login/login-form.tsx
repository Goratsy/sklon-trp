'use client';

import { cn } from '@/shared/lib/utils';
import { AuthError } from '@/shared/store/auth';
import { Button } from '@/shared/ui/button/button';
import { Typography } from '@/shared/ui/typography/typography';

import { FormField } from './components/form-field';
import { FormLinks } from './components/form-links';
import { useLoginForm } from './hooks/use-login-form';

/**
 * Компонент формы входа в систему
 * @returns JSX элемент с формой входа
 */
export function LoginForm() {
  const {
    authMethod,
    email,
    error,
    handleAuthMethodChange,
    handleEmailChange,
    handlePasswordChange,
    handlePhoneChange,
    handleSubmit,
    isLoading,
    password,
    phoneNumber,
  } = useLoginForm();

  const isInstructorMode = authMethod === 'phone-password';

  return (
    <div className="flex min-h-screen flex-col p-4">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-maximum space-y-6 rounded-lg bg-white p-6">
          <div className="text-center">
            <Typography className="text-2xl regular sm:text-2xl" color="orange" variant="h2">
              Вход
            </Typography>
          </div>

          <form className="space-y-6 black" noValidate onSubmit={handleSubmit}>
            {/* Выбор метода авторизации */}
            <div className="flex gap-2">
              <Button
                className={cn('flex-1 font-light', !isInstructorMode ? '' : 'border border-input')}
                onClick={() => handleAuthMethodChange('phone-sms')}
                type="button"
                variant={!isInstructorMode ? 'default' : 'ghost'}
              >
                По телефону
              </Button>
              <Button
                className={cn('flex-1 font-light', isInstructorMode ? '' : 'border border-input')}
                onClick={() => handleAuthMethodChange('phone-password')}
                type="button"
                variant={isInstructorMode ? 'default' : 'ghost'}
              >
                Для инструктора
              </Button>
            </div>

            {/* Поле телефона для клиентов */}
            {!isInstructorMode && (
              <FormField
                id="phoneNumber"
                label="Номер телефона"
                onChange={handlePhoneChange}
                placeholder="Введите номер телефона"
                required
                type="tel"
                value={phoneNumber}
              />
            )}

            {/* Поле email для инструкторов */}
            {isInstructorMode && (
              <FormField
                id="email"
                label="Email"
                onChange={handleEmailChange}
                placeholder="Введите email"
                required
                type="email"
                value={email}
              />
            )}

            {/* Поле пароля для инструкторов */}
            {isInstructorMode && (
              <FormField
                id="password"
                label="Пароль"
                onChange={handlePasswordChange}
                placeholder="Введите пароль"
                required
                type="password"
                value={password}
              />
            )}

            {/* Отображение ошибок */}
            <AuthError error={error} />

            <div className="flex justify-center">
              <Button
                className="w-auto px-32 font-light"
                disabled={isLoading}
                size="default"
                type="submit"
                variant="default"
              >
                {isLoading ? 'Вход...' : 'Войти'}
              </Button>
            </div>
          </form>

          <FormLinks showForgotPassword={isInstructorMode} showRegister={!isInstructorMode} />
        </div>
      </div>
    </div>
  );
}

export default LoginForm;
