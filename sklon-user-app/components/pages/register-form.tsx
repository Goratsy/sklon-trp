"use client";

import * as React from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Typography } from "@/shared/ui/typography";
import { Link } from "@/shared/ui/link";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  age: string;
  gender: string;
  agreementPersonalData: boolean;
  agreementService: boolean;
};

export function RegisterForm() {
  const [formData, setFormData] = React.useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    agreementPersonalData: false,
    agreementService: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Здесь будет логика регистрации
    console.log("Register:", formData);
  };

  const handleChange = <K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) => setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography
            variant="h1"
            color="orange"
            className="text-4xl font-bold mb-8 sm:text-5xl"
          >
            Регистрация
          </Typography>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label
              htmlFor="firstName"
              className="text-gray-700 dark:text-gray-300"
            >
              Имя <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              id="firstName"
              type="text"
              placeholder="Введите Ваше имя"
              value={formData.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              required
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="lastName"
              className="text-gray-700 dark:text-gray-300"
            >
              Фамилия
            </Label>
            <Input
              id="lastName"
              type="text"
              placeholder="Введите Вашу фамилию"
              value={formData.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">
              Электронная почта{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Введите электронную почту"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="phoneNumber"
              className="text-gray-700 dark:text-gray-300"
            >
              Номер телефона{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              id="phoneNumber"
              type="tel"
              placeholder="Введите номер телефона"
              value={formData.phoneNumber}
              onChange={(e) => handleChange("phoneNumber", e.target.value)}
              required
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-gray-700 dark:text-gray-300"
            >
              Пароль <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="Введите пароль"
              value={formData.password}
              onChange={(e) => handleChange("password", e.target.value)}
              required
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="confirmPassword"
              className="text-gray-700 dark:text-gray-300"
            >
              Повторите пароль{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Повторите пароль"
              value={formData.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
              required
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age" className="text-gray-700 dark:text-gray-300">
                Возраст
              </Label>
              <Select
                value={formData.age}
                onValueChange={(value) => handleChange("age", value)}
              >
                <SelectTrigger id="age" className="w-full">
                  <SelectValue placeholder="Не выбрано" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="child">До 18 лет</SelectItem>
                  <SelectItem value="18-25">18-25 лет</SelectItem>
                  <SelectItem value="26-35">26-35 лет</SelectItem>
                  <SelectItem value="36-50">36-50 лет</SelectItem>
                  <SelectItem value="50+">Старше 50 лет</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="gender"
                className="text-gray-700 dark:text-gray-300"
              >
                Пол
              </Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => handleChange("gender", value)}
              >
                <SelectTrigger id="gender" className="w-full">
                  <SelectValue placeholder="Не выбрано" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Мужской</SelectItem>
                  <SelectItem value="female">Женский</SelectItem>
                  <SelectItem value="not-stated">Не указан</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Checkbox
                id="agreementPersonalData"
                checked={formData.agreementPersonalData}
                onCheckedChange={(checked) =>
                  handleChange("agreementPersonalData", Boolean(checked))
                }
              />
              <Label
                htmlFor="agreementPersonalData"
                className="text-sm font-normal text-gray-700 dark:text-gray-300 cursor-pointer"
              >
                Согласие на обработку персональных данных
              </Label>
            </div>
            <div className="flex items-center gap-3">
              <Checkbox
                id="agreementService"
                checked={formData.agreementService}
                onCheckedChange={(checked) =>
                  handleChange("agreementService", Boolean(checked))
                }
              />
              <Label
                htmlFor="agreementService"
                className="text-sm font-normal text-gray-700 dark:text-gray-300 cursor-pointer"
              >
                Соглашение с политикой сервиса
              </Label>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/login"
              className="text-[hsl(var(--button-primary))] text-sm hover:underline"
            >
              Войти в существующий аккаунт
            </Link>
          </div>

          <Button type="submit" variant="orange" className="w-full" size="lg">
            Зарегистрироваться
          </Button>
        </form>
      </div>
    </div>
  );
}
