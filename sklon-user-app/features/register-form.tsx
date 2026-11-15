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
    <div className="flex min-h-screen flex-col p-4">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-md space-y-6 rounded-lg bg-white p-6">
          <div className="text-center">
            <Typography className="text-2xl regular sm:text-2xl" color="orange" variant="h2">
              Регистрация
            </Typography>
          </div>

          <form className="space-y-6 black" onSubmit={handleSubmit}>
            <FormField
              id="fullName"
              label="ФИО"
              onChange={(value) => handleChange('fullName', value)}
              placeholder="Введите ФИО"
              required
              type="text"
              value={formData.fullName}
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

            <div className="text-center pt-20">
              <Link className="text-link text-sm font-normal" href="/login">
                Войти в существующий аккаунт
              </Link>
            </div>

            {/* Отображение ошибок */}
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <div className="flex justify-center">
              <Button
                className="w-auto px-10 font-light"
                disabled={isLoading}
                size="default"
                type="submit"
                variant="default"
              >
                {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default RegisterForm;
