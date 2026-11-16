// 'ПН', 'Вт', ...
export const formatWeekdayName = (date: Date) => {
  const name = date.toLocaleDateString('ru-RU', { weekday: 'short' });
  const cleaned = name.replace('.', '');
  return cleaned.toUpperCase();
};

export const formatCaption = (date: Date) => {
  const dataWithYear = date
    .toLocaleDateString('ru-RU', {
      month: 'long',
      year: 'numeric',
    })
    .split(' ');
  const capitalized = dataWithYear[0].charAt(0).toUpperCase() + dataWithYear[0].slice(1);
  return `${capitalized} ${dataWithYear[1]}`;
};

export const normalizedDasabledDates = (disabledDates: (Date | string)[]) =>
  (disabledDates || [])
    .map((d) => (typeof d === 'string' ? new Date(d) : d))
    .filter((d) => d instanceof Date && !Number.isNaN(d.getTime()));

export const disabledList = (todayStart: Date | null, normalizedDisabled: Date[]) => {
  const arr: (Date | { before: Date })[] = [];
  // Добавляем блокировку прошлых дат только если todayStart передан
  if (todayStart) {
    arr.push({ before: todayStart });
  }
  // Добавляем уникальные даты
  const uniq = new Map<number, Date>();
  for (const d of normalizedDisabled) {
    const key = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    if (!uniq.has(key)) uniq.set(key, new Date(d.getFullYear(), d.getMonth(), d.getDate()));
  }
  for (const d of uniq.values()) arr.push(d);
  return arr;
};
