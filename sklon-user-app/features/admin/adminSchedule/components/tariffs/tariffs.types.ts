export type TariffsFormData = {
  date: Date | null;
  duration: number | null;
  students: {
    type: 'adults' | 'children' | 'none';
    adults: number;
    children: number;
  };
};
