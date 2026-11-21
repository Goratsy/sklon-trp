import { FC, FormEvent, useState } from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';

import { TariffCard } from '@/entities';
import TariffCardImage from '@/public/images/tariffPage/tariffCardImage.jpg';
import { TariffResponse } from '@/shared/api';
import { Button, Carousel, Typography } from '@/shared/ui';

import { DrawerDuration } from './components/drawerDuration';
import { DrawerInputDate } from './components/drawerInputDate';
import { DrawerInputStudent } from './components/drawerInputStudent';
import { useInstructorTariffs } from './hooks';
import { defaultTariffsFormValues, filterTariffsByForm } from './tariffs.helpers';
import { TariffsFormData } from './tariffs.types';

type TariffsProps = {
  instructorId: number;
  enabledRequest: boolean;
};

export const Tariffs: FC<TariffsProps> = ({ enabledRequest, instructorId }) => {
  const tariffForm = useForm({ defaultValues: defaultTariffsFormValues });
  const { handleSubmit } = tariffForm;

  const [filteredTariffs, setFilteredTariffs] = useState<TariffResponse[]>([]);

  const handleShowInstructor = (e: FormEvent) => {
    e.preventDefault();
    handleSubmit(onSubmit)();
  };

  const { tariffs } = useInstructorTariffs({
    enabled: enabledRequest,
    instructorId,
  });

  const onSubmit: SubmitHandler<TariffsFormData> = (data) => {
    console.group('Данные формы:');
    console.log(data);
    console.groupEnd();

    const filtered = filterTariffsByForm(tariffs, data);
    console.log(filtered);
    setFilteredTariffs(filtered);
  };

  // Группируем тарифы по продолжительности
  const groupedTariffs: Record<string, TariffResponse[]> = {};

  for (const tariff of filteredTariffs) {
    const duration = tariff.instructionDurationInMinutes;
    if (!duration) continue;

    const durationInHours = duration / 60;
    let durationKey: string;

    if (durationInHours === 1 || (durationInHours > 1 && durationInHours < 2)) {
      // 1 час, 1.5 часа
      durationKey = `${durationInHours} час${durationInHours === 1 ? '' : 'а'}`;
    } else if (durationInHours >= 2 && durationInHours <= 4) {
      // 2 часа, 3 часа, 4 часа
      durationKey = `${durationInHours} часа`;
    } else if (durationInHours > 4 && durationInHours < 5) {
      // 4.5 часа
      durationKey = `${durationInHours} часа`;
    } else {
      // 5 часов, 6 часов, 1.1 часа и т.д.
      durationKey = `${durationInHours} часов`;
    }

    if (!groupedTariffs[durationKey]) {
      groupedTariffs[durationKey] = [];
    }

    groupedTariffs[durationKey].push(tariff);
  }

  // Форматируем период для отображения
  const formatPeriod = (tariff: TariffResponse) => {
    if (!tariff.season) return '';

    const start = new Date(tariff.season.startDate ?? '').toLocaleDateString('ru-RU');
    const end = new Date(tariff.season.endDate ?? '').toLocaleDateString('ru-RU');

    return `${start} – ${end}`;
  };

  return (
    <div>
      <FormProvider {...tariffForm}>
        <form className="grid grid-cols-2 gap-2.5 px-[25px]" onSubmit={handleShowInstructor}>
          <DrawerInputDate />
          <DrawerDuration />
          <DrawerInputStudent />

          <div className="col-span-2">
            <Button className="mb-[7px]" type="submit" variant="confirm">
              Показать тариф
            </Button>

            <Typography className="text-center" color="destructive" variant="p">
              *Стоимость указана за одного человека
            </Typography>
          </div>
        </form>
      </FormProvider>

      <div className="mt-5 flex flex-col gap-8">
        {Object.keys(groupedTariffs).length > 0 ? (
          Object.entries(groupedTariffs).map(([duration, tariffs]) => (
            <div key={duration}>
              <Typography className="text-center" color="primary" variant="h2">
                {duration}
              </Typography>

              <Carousel classNameSlide="max-w-[250px] last:pr-4" classNameSlideContainer="mb-[5px]">
                {tariffs.map((tariff) => (
                  <TariffCard
                    className=""
                    imageUrl={TariffCardImage.src}
                    key={tariff.id}
                    period={formatPeriod(tariff)}
                    price={tariff.priceForPersonInRub || 0}
                  />
                ))}
              </Carousel>
            </div>
          ))
        ) : (
          <div className="mt-5 text-center">
            <Typography color="secondary" variant="p">
              Выберите параметры и нажмите Показать тариф
            </Typography>
          </div>
        )}
      </div>
    </div>
  );
};
