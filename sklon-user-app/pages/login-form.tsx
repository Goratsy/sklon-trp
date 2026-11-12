"use client";

import * as React from "react";

import { Button } from "@/shared/ui/button/button";
import { Input } from "@/shared/ui/input/input";
import { Label } from "@/shared/ui/label/label";
import { Link } from "@/shared/ui/link/link";
import { Typography } from "@/shared/ui/typography/typography";

export function LoginForm() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Здесь будет логика входа
    console.log("Login:", { email, password });
  };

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
          <div className="space-y-2">
            <Label className="text-gray-700 dark:text-gray-300" htmlFor="email">
              Электронная почта{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              className="w-full"
              id="email"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Введите электронную почту"
              required
              type="email"
              value={email}
            />
          </div>

          <div className="space-y-2">
            <Label
              className="text-gray-700 dark:text-gray-300"
              htmlFor="password"
            >
              Пароль <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              className="w-full"
              id="password"
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              required
              type="password"
              value={password}
            />
          </div>

          <Button className="w-full" size="lg" type="submit" variant="orange">
            Войти
          </Button>
        </form>

        <div className="space-y-3 text-center">
          <div>
            <Link
              className="text-[hsl(var(--button-primary))] text-sm hover:underline"
              href="/forgot-password"
            >
              Забыли пароль?
            </Link>
          </div>
          <div>
            <Link
              className="text-[hsl(var(--button-primary))] text-sm hover:underline"
              href="/register"
            >
              Зарегистрироваться
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
