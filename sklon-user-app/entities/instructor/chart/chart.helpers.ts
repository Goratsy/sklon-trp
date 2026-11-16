import { DayData } from './chart';

const WEEK_ORDER = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const;

function normalizeDayLabel(raw: string) {
  const s = String(raw || '').trim();
  if (!s) return s;
  if (s.length === 1) return s[0].toUpperCase();
  return s[0].toUpperCase() + (s[1] ? s[1].toLowerCase() : '');
}

// Формат отображения делений оси Y в тысячах: 0 -> "0", 1500 -> "1.5", 2000 -> "2"
export const yTickFormatter = (value: number) => {
  const inThousands = value / 1000;
  if (Number.isInteger(inThousands)) return `${inThousands}`;
  return `${Number(inThousands.toFixed(1))}`;
};

export const normalized = (data: DayData[]) => {
  // Создаём map по нормализованным дням
  const map = new Map<string, DayData>();
  for (const d of data || []) {
    const day = normalizeDayLabel(d.day);
    map.set(day, { ...d, day });
  }

  // Упорядочиваем данные начиная с Пн -> Вс, заполняем нулями отсутствующие дни
  return WEEK_ORDER.map((day) => {
    const existing = map.get(day);
    return {
      day,
      earnings: existing?.earnings ?? 0,
      lessons: existing?.lessons ?? 0,
    };
  });
};

// Формат тултипа — показывает полное число с разделителями и опциональной валютой
export const tooltipValueNode = (value: number) => {
  try {
    const formatted = value.toLocaleString('ru-RU');
    return `${formatted}₽`;
  } catch {
    return String(value);
  }
};

export const getCellColor = (value: number, averageEarnings: number) =>
  value > averageEarnings ? 'var(--color-primary)' : 'var(--color-secondary)';
