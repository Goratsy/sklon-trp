'use client';

import { type ChangeEvent, type KeyboardEvent, useEffect, useRef } from 'react';

interface OtpInputsProps {
  length: number;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Самописный компонент для ввода OTP кода
 * Полный контроль над поведением без внешних библиотек
 */
export function OtpInputs({ length, onChange, value }: OtpInputsProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // Инициализируем массив refs
    if (inputRefs.current.length !== length) {
      inputRefs.current = Array.from({ length }, () => null);
    }
  }, [length]);

  /**
   * Обработчик изменения значения в инпуте
   */
  const handleChange = (index: number, e: ChangeEvent<HTMLInputElement>): void => {
    const inputValue = e.target.value;
    
    // Разрешаем только цифры
    const digitsOnly = inputValue.replaceAll(/\D/g, '');
    
    // Если ввели несколько цифр (например, вставили код), обрабатываем все
    if (digitsOnly.length > 1) {
      const newValue = digitsOnly.slice(0, length);
      onChange(newValue);
      
      // Фокусируемся на последний заполненный инпут или следующий пустой
      const nextIndex = Math.min(newValue.length - 1, length - 1);
      inputRefs.current[nextIndex]?.focus();
      return;
    }
    
      // Односимвольный ввод
      if (digitsOnly) {
        const currentValue = [...value];
        currentValue[index] = digitsOnly;
        const newValue = currentValue.slice(0, length).join('');
        onChange(newValue);
        
        // Переходим к следующему инпуту, если он существует
        if (index < length - 1 && inputRefs.current[index + 1]) {
          inputRefs.current[index + 1]?.focus();
        }
      } else {
        // Если удалили символ, очищаем текущий и переходим назад
        const currentValue = [...value];
        currentValue[index] = '';
        onChange(currentValue.join(''));
      }
  };

  /**
   * Обработчик удаления (Backspace/Delete)
   */
  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      // Если текущий инпут пустой, переходим к предыдущему
      inputRefs.current[index - 1]?.focus();
    }
  };

  /**
   * Обработчик вставки (Paste)
   */
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replaceAll(/\D/g, '').slice(0, length);
    if (pastedData) {
      onChange(pastedData);
      const nextIndex = Math.min(pastedData.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length }, (_, index) => {
        const digit = value[index] || '';
        const filled = Boolean(digit);

        return (
          <div className="relative inline-block w-12 h-12" key={index}>
            <input
              className={`absolute inset-0 w-full h-full rounded-full border-0 bg-transparent text-center text-lg font-semibold outline-none focus:ring-0 ${
                filled ? 'text-black z-10' : 'text-transparent z-0'
              }`}
              inputMode="numeric"
              maxLength={1}
              onChange={(e) => handleChange(index, e)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              pattern="[0-9]*"
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              value={digit}
            />
            {!filled && (
              <span
                aria-hidden
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-primary pointer-events-none z-10"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

