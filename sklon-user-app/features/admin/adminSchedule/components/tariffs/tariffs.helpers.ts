import { TariffsFormData } from './tariffs.types';

export const defaultTariffsFormValues: TariffsFormData = {
  date: new Date(2026, 0, 21),
  duration: null,
  students: {
    adults: 0,
    children: 0,
    type: 'none',
  },
};
