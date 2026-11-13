'use client';

import * as React from 'react';

import { Input } from '@/shared/ui/input/input';
import { Label } from '@/shared/ui/label/label';

interface PhoneInputProps {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

/**
 * Максимальная длина номера телефона (11 цифр для российских номеров)
 */
const MAX_PHONE_LENGTH = 11;

/**
 * Извлекает только цифры из строки, нормализует и ограничивает длину до MAX_PHONE_LENGTH
 * Нормализация: если номер начинается с 8, заменяем на 7 (для единообразия)
 */
function extractAndNormalizeDigits(value: string): string {
  const digits = value.replaceAll(/\D/g, '').slice(0, MAX_PHONE_LENGTH);

  // Если номер начинается с 8, заменяем на 7 для единообразия (будет отображаться как +7)
  if (digits.startsWith('8')) {
    return `7${digits.slice(1)}`;
  }

  return digits;
}

/**
 * Форматирует номер телефона для отображения
 * Всегда показывает формат +7 (XXX) XXX-XX-XX для номеров, начинающихся с 7
 */
function formatPhoneNumber(value: string): string {
  const digits = value.replaceAll(/\D/g, '').slice(0, MAX_PHONE_LENGTH);

  if (!digits || digits.length === 0) {
    return '';
  }

  // Нормализуем: если начинается с 8, заменяем на 7
  const normalizedDigits = digits.startsWith('8') ? `7${digits.slice(1)}` : digits;

  // Форматируем только номера, начинающиеся с 7
  if (normalizedDigits.startsWith('7')) {
    const rest = normalizedDigits.slice(1);
    if (rest.length === 0) return '+7';
    if (rest.length <= 3) return `+7 (${rest}`;
    if (rest.length <= 6) return `+7 (${rest.slice(0, 3)}) ${rest.slice(3)}`;
    if (rest.length <= 8) return `+7 (${rest.slice(0, 3)}) ${rest.slice(3, 6)}-${rest.slice(6)}`;
    return `+7 (${rest.slice(0, 3)}) ${rest.slice(3, 6)}-${rest.slice(6, 8)}-${rest.slice(8, 10)}`;
  }

  return normalizedDigits;
}

/**
 * Обрабатывает нажатия клавиш в поле ввода телефона
 * Разрешает только цифры, навигационные клавиши и комбинации копирования/вставки
 */
function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>): void {
  // Разрешаем только цифры
  const isDigit = /^\d$/.test(e.key);

  // Разрешаем навигационные клавиши
  const isNavigationKey = [
    'Backspace',
    'Delete',
    'Tab',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Home',
    'End',
  ].includes(e.key);

  // Разрешаем стандартные комбинации копирования/вставки (Ctrl+C, Ctrl+V и т.д.)
  const isModifierKey = e.ctrlKey || e.metaKey;
  const isCopyPasteKey = isModifierKey && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase());

  // Блокируем все, кроме цифр, навигационных клавиш и комбинаций копирования/вставки
  if (!isDigit && !isNavigationKey && !isCopyPasteKey) {
    e.preventDefault();
  }
}

/**
 * Компонент поля ввода номера телефона
 */
export function PhoneInput({
  id,
  label,
  onChange,
  placeholder = '+7 (999) 123-45-67',
  required = false,
  value,
}: PhoneInputProps) {
  const displayValue = formatPhoneNumber(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    // Извлекаем только цифры и нормализуем (8 → 7)
    const normalizedDigits = extractAndNormalizeDigits(e.target.value);
    onChange(normalizedDigits);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    // Извлекаем только цифры и нормализуем при вставке
    const normalizedDigits = extractAndNormalizeDigits(pastedText);
    onChange(normalizedDigits);
  };

  return (
    <div className="space-y-2">
      <Label className="text-gray-700 dark:text-gray-300" htmlFor={id}>
        {label} {required ? <span className="text-[hsl(var(--button-delete))]">*</span> : null}
      </Label>
      <Input
        className="w-full"
        id={id}
        inputMode="numeric"
        maxLength={17}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        placeholder={placeholder}
        required={required}
        type="tel"
        value={displayValue}
      />
    </div>
  );
}
