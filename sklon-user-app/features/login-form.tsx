'use client';

import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button/button';
import { Typography } from '@/shared/ui/typography/typography';

import { FormField } from './login-form/components/form-field';
import { FormLinks } from './login-form/components/form-links';
import { useLoginForm } from './login-form/hooks/use-login-form';

/**
 * Компонент формы входа в систему
 * @returns JSX элемент с формой входа
 */
export function LoginForm() {
  const {
    authMethod,
    error,
    handleAuthMethodChange,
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
        <div className="w-full max-w-md space-y-6 rounded-lg bg-white p-6">
          <div className="text-center">
            <Typography className="text-2xl regular sm:text-2xl" color="orange" variant="h2">
              Вход
            </Typography>
          </div>

          <form className="space-y-6 black" onSubmit={handleSubmit}>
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

            {/* Поле телефона */}
            <FormField
              id="phoneNumber"
              label="Номер телефона"
              onChange={handlePhoneChange}
              placeholder="Введите номер телефона"
              required
              type="tel"
              value={phoneNumber}
            />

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
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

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

          <FormLinks showForgotPassword={isInstructorMode} />
        </div>
      </div>
    </div>
  );
}

export default LoginForm;
