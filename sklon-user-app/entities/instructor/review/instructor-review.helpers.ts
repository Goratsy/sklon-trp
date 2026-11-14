export const formatTimeAgo = (days: number): string => {
  // Если 0 дней - сегодня
  if (days === 0) return 'Сегодня';

  // Если 1 день - вчера
  if (days === 1) return 'Вчера';

  // Если меньше месяца - показываем в днях
  if (days < 30) {
    return formatDays(days);
  }

  // Если меньше года - показываем в месяцах
  if (days < 365) {
    return formatMonths(days);
  }

  // Если больше года - показываем в годах
  return formatYears(days);
};

// Форматирование дней
const formatDays = (days: number): string => {
  const lastDigit = days % 10;
  const lastTwoDigits = days % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${days} дней назад`;
  }

  if (lastDigit === 1) {
    return `${days} день назад`;
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${days} дня назад`;
  }

  return `${days} дней назад`;
};

// Форматирование месяцев
const formatMonths = (days: number): string => {
  const months = Math.floor(days / 30);
  const remainingDays = days % 30;

  // Если осталось меньше 15 дней, округляем вниз, иначе вверх
  const roundedMonths = remainingDays >= 15 ? months + 1 : months;

  const lastDigit = roundedMonths % 10;
  const lastTwoDigits = roundedMonths % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${roundedMonths} месяцев назад`;
  }

  if (lastDigit === 1) {
    return `${roundedMonths} месяц назад`;
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${roundedMonths} месяца назад`;
  }

  return `${roundedMonths} месяцев назад`;
};

// Форматирование лет
const formatYears = (days: number): string => {
  const years = Math.floor(days / 365);
  const remainingMonths = Math.floor((days % 365) / 30);

  // Если осталось больше 6 месяцев, добавляем полгода
  const roundedYears = remainingMonths >= 6 ? years + 1 : years;

  const lastDigit = roundedYears % 10;
  const lastTwoDigits = roundedYears % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${roundedYears} лет назад`;
  }

  if (lastDigit === 1) {
    return `${roundedYears} год назад`;
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${roundedYears} года назад`;
  }

  return `${roundedYears} лет назад`;
};
