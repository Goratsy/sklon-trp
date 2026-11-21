export type TariffsFormData = {
  date: Date | null;
  duration: number | null;
  students: {
    type: 'Child' | 'GrownUp' | null;
    amount: number;
  };
};
