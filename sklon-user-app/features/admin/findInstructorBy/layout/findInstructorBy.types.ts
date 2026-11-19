type DrawerDateData = {
  date: Date | null;
  startTime: string | null;
  endTime: string | null;
};

export type SearchFormData = {
  dateData: DrawerDateData;
  resort: 'Архыз' | 'Роза Хутор' | '';
  sport: 'Сноуборд' | 'Горные лыжи' | '';
  students: {
    type: 'adults' | 'children' | 'none';
    adults: number;
    children: number;
  };
  bookingNumber: number;
  fullNameInstructor: string;
  fullNameStudent: string;
};

export type DrawerFilterProps = { updateFilter: () => void };
