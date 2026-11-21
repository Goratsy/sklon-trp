import { TariffsFormData } from './tariffs.types';

export const defaultTariffsFormValues: TariffsFormData = {
  date: null,
  duration: null,
  students: {
    amount: 0,
    type: null,
  },
};

import { TariffResponse } from '@/shared/api';

export const filterTariffsByForm = (
  tariffs: readonly TariffResponse[],
  form: TariffsFormData,
): TariffResponse[] => {
  return tariffs.filter((tariff) => {
    // длительность занятия
    if (
      form.duration !== undefined &&
      Number(form.duration) * 60 !== tariff.instructionDurationInMinutes
    ) {
      return false;
    }

    // количество учеников
    if (
      form.students.amount !== 0 &&
      (Number(form.students.amount) < Number(tariff.minClientsCount) ||
        Number(form.students.amount) > Number(tariff.maxClientsCount))
    ) {
      return false;
    }

    // тип учеников
    if (form.students.type !== null && form.students.type !== tariff.age) {
      return false;
    }

    // дата (если выбрана)
    if (form.date) {
      const selectedDate = new Date(form.date);
      const start = new Date(String(tariff.season?.startDate));
      const end = new Date(String(tariff.season?.endDate));

      if (selectedDate < start || selectedDate > end) {
        return false;
      }
    }

    return true;
  });
};
