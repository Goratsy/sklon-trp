'use client';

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

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography className="text-4xl font-bold mb-8 sm:text-5xl" color="orange" variant="h1">
            Вход
          </Typography>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Выбор метода авторизации */}
          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={() => handleAuthMethodChange('phone-password')}
              type="button"
              variant={authMethod === 'phone-password' ? 'orange' : 'outline'}
            >
              Телефон
            </Button>
            <Button
              className="flex-1"
              onClick={() => handleAuthMethodChange('email-password')}
              type="button"
              variant={authMethod === 'email-password' ? 'orange' : 'outline'}
            >
              Email
            </Button>
          </div>

          {/* Поле телефона или email */}
          {authMethod === 'phone-password' ? (
            <FormField
              id="phoneNumber"
              label="Номер телефона"
              onChange={handlePhoneChange}
              placeholder="+7 (999) 123-45-67"
              required
              type="tel"
              value={phoneNumber}
            />
          ) : (
            <FormField
              id="email"
              label="Электронная почта"
              onChange={handleEmailChange}
              placeholder="Введите электронную почту"
              required
              type="email"
              value={email}
            />
          )}

          <FormField
            id="password"
            label="Пароль"
            onChange={handlePasswordChange}
            placeholder="Введите пароль"
            required
            type="password"
            value={password}
          />

          {/* Отображение ошибок */}
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <Button className="w-full" disabled={isLoading} size="lg" type="submit" variant="orange">
            {isLoading ? 'Вход...' : 'Войти'}
          </Button>
        </form>

        <FormLinks />
      </div>
    </div>
  );
}

// Default export для совместимости с Next.js Pages Router (не используется, так как используется App Router)
export default LoginForm;
