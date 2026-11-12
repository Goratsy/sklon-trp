"use client";

import * as React from "react";

import { Button } from "@/shared/ui/button/button";
import { Checkbox } from "@/shared/ui/checkbox/checkbox";
import { Input } from "@/shared/ui/input/input";
import { Label } from "@/shared/ui/label/label";
import { Link } from "@/shared/ui/link/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select/select";
import { Typography } from "@/shared/ui/typography/typography";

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
    age: "",
    agreementPersonalData: false,
    agreementService: false,
    confirmPassword: "",
    email: "",
    firstName: "",
    gender: "",
    lastName: "",
    password: "",
    phoneNumber: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Здесь будет логика регистрации
    console.log("Register:", formData);
  };

  const handleChange = <K extends keyof FormData>(
    field: K,
    value: FormData[K]
  ) => setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Typography
            className="text-4xl font-bold mb-8 sm:text-5xl"
            color="orange"
            variant="h1"
          >
            Регистрация
          </Typography>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label
              className="text-gray-700 dark:text-gray-300"
              htmlFor="firstName"
            >
              Имя <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              className="w-full"
              id="firstName"
              onChange={(e) => handleChange("firstName", e.target.value)}
              placeholder="Введите Ваше имя"
              required
              type="text"
              value={formData.firstName}
            />
          </div>

          <div className="space-y-2">
            <Label
              className="text-gray-700 dark:text-gray-300"
              htmlFor="lastName"
            >
              Фамилия
            </Label>
            <Input
              className="w-full"
              id="lastName"
              onChange={(e) => handleChange("lastName", e.target.value)}
              placeholder="Введите Вашу фамилию"
              type="text"
              value={formData.lastName}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-gray-700 dark:text-gray-300" htmlFor="email">
              Электронная почта{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              className="w-full"
              id="email"
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="Введите электронную почту"
              required
              type="email"
              value={formData.email}
            />
          </div>

          <div className="space-y-2">
            <Label
              className="text-gray-700 dark:text-gray-300"
              htmlFor="phoneNumber"
            >
              Номер телефона{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              className="w-full"
              id="phoneNumber"
              onChange={(e) => handleChange("phoneNumber", e.target.value)}
              placeholder="Введите номер телефона"
              required
              type="tel"
              value={formData.phoneNumber}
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
              onChange={(e) => handleChange("password", e.target.value)}
              placeholder="Введите пароль"
              required
              type="password"
              value={formData.password}
            />
          </div>

          <div className="space-y-2">
            <Label
              className="text-gray-700 dark:text-gray-300"
              htmlFor="confirmPassword"
            >
              Повторите пароль{" "}
              <span className="text-[hsl(var(--button-delete))]">*</span>
            </Label>
            <Input
              className="w-full"
              id="confirmPassword"
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
              placeholder="Повторите пароль"
              required
              type="password"
              value={formData.confirmPassword}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-700 dark:text-gray-300" htmlFor="age">
                Возраст
              </Label>
              <Select
                onValueChange={(value) => handleChange("age", value)}
                value={formData.age}
              >
                <SelectTrigger className="w-full" id="age">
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
                className="text-gray-700 dark:text-gray-300"
                htmlFor="gender"
              >
                Пол
              </Label>
              <Select
                onValueChange={(value) => handleChange("gender", value)}
                value={formData.gender}
              >
                <SelectTrigger className="w-full" id="gender">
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
                checked={formData.agreementPersonalData}
                id="agreementPersonalData"
                onCheckedChange={(checked) =>
                  handleChange("agreementPersonalData", Boolean(checked))
                }
              />
              <Label
                className="text-sm font-normal text-gray-700 dark:text-gray-300 cursor-pointer"
                htmlFor="agreementPersonalData"
              >
                Согласие на обработку персональных данных
              </Label>
            </div>
            <div className="flex items-center gap-3">
              <Checkbox
                checked={formData.agreementService}
                id="agreementService"
                onCheckedChange={(checked) =>
                  handleChange("agreementService", Boolean(checked))
                }
              />
              <Label
                className="text-sm font-normal text-gray-700 dark:text-gray-300 cursor-pointer"
                htmlFor="agreementService"
              >
                Соглашение с политикой сервиса
              </Label>
            </div>
          </div>

          <div className="text-center">
            <Link
              className="text-[hsl(var(--button-primary))] text-sm hover:underline"
              href="/login"
            >
              Войти в существующий аккаунт
            </Link>
          </div>

          <Button className="w-full" size="lg" type="submit" variant="orange">
            Зарегистрироваться
          </Button>
        </form>
      </div>
    </div>
  );
}
