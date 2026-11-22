import { FormEvent } from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';

import { TariffCard } from '@/entities';
import { Button, Carousel, Typography } from '@/shared/ui';

import { DrawerDuration } from './components/drawerDuration';
import { DrawerInputDate } from './components/drawerInputDate';
import { DrawerInputStudent } from './components/drawerInputStudent';
import { defaultTariffsFormValues } from './tariffs.helpers';
import { TariffsFormData } from './tariffs.types';

const onSubmit: SubmitHandler<TariffsFormData> = () => {
  console.group('Данные формы:');
  console.groupEnd();
};

export function Tariffs() {
  const tariffForm = useForm({ defaultValues: defaultTariffsFormValues });
  const { handleSubmit } = tariffForm;

  const handleShowInstructor = (e: FormEvent) => {
    e.preventDefault();
    handleSubmit(onSubmit)();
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
        <div>
          <Typography className="text-center" color="primary" variant="h2">
            1.5 часа
          </Typography>

          <Carousel classNameSlide="max-w-[250px] last:pr-4" classNameSlideContainer="mb-[5px]">
            {/* {tariffs.map((tariff, index) => (
              <TariffCard
                imageUrl={tariff.imageUrl}
                key={index}
                period={tariff.period}
                price={tariff.price}
              />
            ))} */}
            <TariffCard
              amountClients={0}
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={5000}
            />
            <TariffCard
              amountClients={0}
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={500}
            />
            <TariffCard
              amountClients={0}
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={1000}
            />
          </Carousel>
        </div>

        <div>
          <Typography className="text-center" color="primary" variant="h2">
            2 часа
          </Typography>

          <Carousel classNameSlide="max-w-[250px] last:pr-4" classNameSlideContainer="mb-[5px]">
            {/* {tariffs.map((tariff, index) => (
              <TariffCard
                imageUrl={tariff.imageUrl}
                key={index}
                period={tariff.period}
                price={tariff.price}
              />
            ))} */}
            <TariffCard
              amountClients={0}
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={5000}
            />
            <TariffCard
              amountClients={0}
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={500}
            />
            <TariffCard
              amountClients={0}
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={1000}
            />
          </Carousel>
        </div>
      </div>
    </div>
  );
}
