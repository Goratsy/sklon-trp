export const getTotalPriceWithCurrency = (value: number) => {
  return `${value}₽`;
};

// Форматтер для корректного отображения количества занятий
export function getLabelLessonFormatter(amount: number): string {
  const lastDigit = amount % 10;
  const lastTwoDigits = amount % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${amount} занятий`;
  }

  if (lastDigit === 1) {
    return `${amount} занятие`;
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${amount} занятия`;
  }

  return `${amount} занятий`;
}
