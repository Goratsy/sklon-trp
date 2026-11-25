const pad = (n: number) => n.toString().padStart(2, '0');

export const formatLocalIso = (value: Date | string, withMs: boolean | undefined = false) => {
  const date = new Date(value);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00${withMs ? '.000' : ''}`;
};

// Функция для объединения даты и времени в локальный ISO
export const combineDateAndTimeToLocalIso = (
  dateValue: Date | string | null,
  time: string | undefined | null, // формат "HH:MM"
): string | undefined => {
  if (!dateValue || !time) return undefined;

  const date = new Date(dateValue);

  const [hours, minutes] = time.split(':').map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return undefined;

  // Создаем новую дату с указанным временем
  const dateTime = new Date(date);
  dateTime.setHours(hours, minutes, 0, 0);

  return formatLocalIso(dateTime, true);
};
