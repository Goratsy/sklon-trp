"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Typography } from "@/components/ui/typography";
import { Link } from "@/components/ui/link";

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
            variant="h1" 
            color="orange"
            className="text-4xl font-bold mb-8 sm:text-5xl"
          >
            Вход
          </Typography>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">
              Электронная почта{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Введите электронную почту"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-700 dark:text-gray-300">
              Пароль{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full"
            />
          </div>

          <Button
            type="submit"
            variant="orange"
            className="w-full"
            size="lg"
          >
            Войти
          </Button>
        </form>

        <div className="space-y-3 text-center">
          <div>
            <Link 
              href="/forgot-password" 
              className="text-[hsl(var(--button-primary))] text-sm hover:underline"
            >
              Забыли пароль?
            </Link>
          </div>
          <div>
            <Link 
              href="/register" 
              className="text-[hsl(var(--button-primary))] text-sm hover:underline"
            >
              Зарегистрироваться
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

