import { SubmitHandler } from 'react-hook-form';

import { SearchFormData } from './findInstructorBy.types';

export const defaultFormValues: SearchFormData = {
  bookingNumber: 0,
  dateData: {
    date: null,
    endTime: null,
    startTime: null,
  },
  fullNameInstructor: '',
  fullNameStudent: '',
  resort: '',
  sport: '',
  students: {
    adults: 0,
    children: 0,
    type: 'none',
  },
};

export const onSubmit: SubmitHandler<SearchFormData> = (data) => {
  console.group('Данные формы:');
  console.log(data);
  console.groupEnd();
};

// Функция для сравнения дат (без времени)
export const isSameDate = (date1: Date | null, date2: Date | null): boolean => {
  if (!date1 || !date2) return false;
  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
};
