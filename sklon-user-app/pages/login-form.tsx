"use client";

import { Button } from "@/shared/ui/button/button";
import { Typography } from "@/shared/ui/typography/typography";

import { FormField } from "./login-form/components/form-field";
import { FormLinks } from "./login-form/components/form-links";
import { useLoginForm } from "./login-form/hooks/use-login-form";

/**
 * Компонент формы входа в систему
 * @returns JSX элемент с формой входа
 */
export function LoginForm() {
  const {
    email,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
    password,
  } = useLoginForm();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography
            className="text-4xl font-bold mb-8 sm:text-5xl"
            color="orange"
            variant="h1"
          >
            Вход
          </Typography>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <FormField
            id="email"
            label="Электронная почта"
            onChange={handleEmailChange}
            placeholder="Введите электронную почту"
            required
            type="email"
            value={email}
          />

          <FormField
            id="password"
            label="Пароль"
            onChange={handlePasswordChange}
            placeholder="Введите пароль"
            required
            type="password"
            value={password}
          />

          <Button className="w-full" size="lg" type="submit" variant="orange">
            Войти
          </Button>
        </form>

        <FormLinks />
      </div>
    </div>
  );
}
