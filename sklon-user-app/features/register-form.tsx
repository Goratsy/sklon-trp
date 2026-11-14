'use client';

import { Button } from '@/shared/ui/button/button';
import { Link } from '@/shared/ui/link/link';
import { Typography } from '@/shared/ui/typography/typography';

import { AgeGenderSelects } from './register-form/components/age-gender-selects';
import { AgreementCheckboxes } from './register-form/components/agreement-checkboxes';
import { FormField } from './register-form/components/form-field';
import { useRegisterForm } from './register-form/hooks/use-register-form';

/**
 * Компонент формы регистрации нового пользователя
 * @returns JSX элемент с формой регистрации
 */
export function RegisterForm() {
  const { error, formData, handleChange, handleSubmit, isLoading } = useRegisterForm();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography className="text-4xl font-bold mb-8 sm:text-5xl" color="orange" variant="h1">
            Регистрация
          </Typography>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <FormField
            id="firstName"
            label="Имя"
            onChange={(value) => handleChange('firstName', value)}
            placeholder="Введите Ваше имя"
            required
            type="text"
            value={formData.firstName}
          />

          <FormField
            id="lastName"
            label="Фамилия"
            onChange={(value) => handleChange('lastName', value)}
            placeholder="Введите Вашу фамилию"
            type="text"
            value={formData.lastName}
          />

          <FormField
            id="email"
            label="Электронная почта"
            onChange={(value) => handleChange('email', value)}
            placeholder="Введите электронную почту"
            required
            type="email"
            value={formData.email}
          />

          <FormField
            id="phoneNumber"
            label="Номер телефона"
            onChange={(value) => handleChange('phoneNumber', value)}
            placeholder="Введите номер телефона"
            required
            type="tel"
            value={formData.phoneNumber}
          />

          <FormField
            id="password"
            label="Пароль"
            onChange={(value) => handleChange('password', value)}
            placeholder="Введите пароль"
            required
            type="password"
            value={formData.password}
          />

          <FormField
            id="confirmPassword"
            label="Повторите пароль"
            onChange={(value) => handleChange('confirmPassword', value)}
            placeholder="Повторите пароль"
            required
            type="password"
            value={formData.confirmPassword}
          />

          <AgeGenderSelects
            age={formData.age}
            gender={formData.gender}
            onAgeChange={(value) => handleChange('age', value)}
            onGenderChange={(value) => handleChange('gender', value)}
          />

          <AgreementCheckboxes
            agreementPersonalData={formData.agreementPersonalData}
            agreementService={formData.agreementService}
            onPersonalDataChange={(checked) => handleChange('agreementPersonalData', checked)}
            onServiceChange={(checked) => handleChange('agreementService', checked)}
          />

          <div className="text-center">
            <Link
              className="text-[hsl(var(--button-primary))] text-sm hover:underline"
              href="/login"
            >
              Войти в существующий аккаунт
            </Link>
          </div>

          {/* Отображение ошибок */}
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <Button className="w-full" disabled={isLoading} size="lg" type="submit" variant="orange">
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </Button>
        </form>
      </div>
    </div>
  );
}

// Default export для совместимости с Next.js Pages Router (не используется, так как используется App Router)
export default RegisterForm;
