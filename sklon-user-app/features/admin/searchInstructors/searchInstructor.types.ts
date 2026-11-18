type DrawerDateData = {
  date: Date | null;
  startTime: string | null;
  endTime: string | null;
  duration: number | null;
};

export type SearchFormData = {
  instructor: string;
  dateData: DrawerDateData;
  resort: 'Архыз' | 'Роза Хутор' | '';
  sport: 'Сноуборд' | 'Горные лыжи' | '';
  students: {
    type: 'adults' | 'children' | 'none';
    adults: number;
    children: number;
  };
};

export type DrawerFilterProps = { updateFilter: () => void };
