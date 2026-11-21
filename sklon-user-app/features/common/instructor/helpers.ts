/**
 * Форматирует опыт инструктора из месяцев в читаемый текст
 * @param experienceInMonths - Опыт в месяцах
 * @returns Отформатированная строка с опытом
 */
export const formatInstructorExperience = (experienceInMonths: number): string => {
  if (experienceInMonths <= 0) {
    return '1 месяц опыта';
  }

  if (experienceInMonths < 12) {
    // Опыт меньше года - показываем в месяцах
    const months = experienceInMonths;

    if (months === 1) {
      return '1 месяц опыта';
    } else if (months >= 2 && months <= 4) {
      return `${months} месяца опыта`;
    } else {
      return `${months} месяцев опыта`;
    }
  } else {
    // Опыт от года и больше - показываем только годы (без месяцев)
    const years = Math.floor(experienceInMonths / 12);

    if (years === 1) {
      return '1 год опыта';
    } else if (years >= 2 && years <= 4) {
      return `${years} года опыта`;
    } else {
      return `${years} лет опыта`;
    }
  }
};
