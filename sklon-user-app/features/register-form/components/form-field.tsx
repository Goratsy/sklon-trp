import * as React from 'react';

import { Input } from '@/shared/ui/input/input';
import { Label } from '@/shared/ui/label/label';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  type?: string;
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
 * Нормализация: если номер начинается с 8, заменяем первую цифру на 7 (для единообразия)
 */
function extractAndNormalizeDigits(value: string): string {
  let digits = value.replaceAll(/\D/g, '');

  // Если номер начинается с 8, заменяем первую цифру на 7 для единообразия (будет отображаться как +7)
  // Заменяем только первую цифру 8 на 7, сохраняя все остальные цифры
  if (digits.startsWith('8')) {
    digits = digits.replace(/^8/, '7');
  }

  // Ограничиваем длину после нормализации
  return digits.slice(0, MAX_PHONE_LENGTH);
}

/**
 * Форматирует номер телефона для отображения
 * Всегда показывает формат +7 (XXX) XXX-XX-XX для номеров, начинающихся с 7
 */
function formatPhoneNumber(value: string): string {
  let digits = value.replaceAll(/\D/g, '');

  if (!digits || digits.length === 0) {
    return '';
  }

  // Нормализуем: если начинается с 8, заменяем первую цифру на 7 (сохраняя все остальные)
  if (digits.startsWith('8')) {
    digits = digits.replace(/^8/, '7');
  }

  // Ограничиваем длину после нормализации
  digits = digits.slice(0, MAX_PHONE_LENGTH);

  // Форматируем только номера, начинающиеся с 7
  if (digits.startsWith('7')) {
    const rest = digits.slice(1);
    if (rest.length === 0) return '+7';
    if (rest.length <= 3) return `+7 (${rest}`;
    if (rest.length <= 6) return `+7 (${rest.slice(0, 3)}) ${rest.slice(3)}`;
    if (rest.length <= 8) return `+7 (${rest.slice(0, 3)}) ${rest.slice(3, 6)}-${rest.slice(6)}`;
    // Для полного номера (10 цифр после 7): +7 (XXX) XXX-XX-XX
    return `+7 (${rest.slice(0, 3)}) ${rest.slice(3, 6)}-${rest.slice(6, 8)}-${rest.slice(8)}`;
  }

  return digits;
}

/**
 * Компонент поля формы
 * @param props - Свойства поля формы
 * @returns JSX элемент поля формы
 */
export function FormField({
  id,
  label,
  onChange,
  placeholder,
  required = false,
  type = 'text',
  value,
}: FormFieldProps) {
  const isPhoneField = type === 'tel';
  const displayValue = isPhoneField ? formatPhoneNumber(value) : value;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (isPhoneField) {
      // Для полей телефона: извлекаем только цифры и нормализуем
      const normalizedDigits = extractAndNormalizeDigits(e.target.value);
      onChange(normalizedDigits);
    } else {
      // Для остальных полей: передаем значение как есть
      onChange(e.target.value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (!isPhoneField) {
      return;
    }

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
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
    if (!isPhoneField) {
      return;
    }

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
        inputMode={isPhoneField ? 'numeric' : undefined}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        placeholder={placeholder}
        required={required}
        type={type}
        value={displayValue}
      />
    </div>
  );
}
