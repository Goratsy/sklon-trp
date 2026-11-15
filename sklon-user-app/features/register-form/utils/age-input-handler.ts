import * as React from 'react';

/**
 * Обработчик изменения возраста
 * Разрешает только цифры и ограничивает значение от 0 до 110
 * @param e - Событие изменения input элемента
 * @param onAgeChange - Callback для обновления значения возраста
 */
export function handleAgeChange(
  e: React.ChangeEvent<HTMLInputElement>,
  onAgeChange: (value: string) => void,
): void {
  const value = e.target.value;
  // Разрешаем только цифры
  if (value === '' || /^\d+$/.test(value)) {
    const numValue = Number.parseInt(value, 10);
    // Ограничиваем значение от 0 до 110
    if (value === '' || (!Number.isNaN(numValue) && numValue >= 0 && numValue <= 110)) {
      onAgeChange(value);
    }
  }
}
