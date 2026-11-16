import { CalendarDays, Timer, User } from 'lucide-react';

import { TariffCard } from '@/entities';
import { Button, Carousel, Input, Typography } from '@/shared/ui';

export function Tariffs() {
  return (
    <div>
      <form className="grid grid-cols-2 gap-2.5 px-[25px]">
        <Input
          className="col-span-1"
          icon={<CalendarDays className="size-[17px] translate-x-px" />}
          placeholder="Дата"
          readOnly
        />

        <Input
          className="col-span-1"
          icon={<Timer className="size-[17px] translate-x-px" />}
          placeholder="Продолжительность"
          readOnly
        />

        <div className="col-span-2">
          <Input
            className="block w-full"
            icon={<User className="size-[17px] translate-x-px" />}
            placeholder="Ученики"
            readOnly
          />
        </div>

        <div className="col-span-2">
          <Button className=" mb-[7px]" variant="confirm">
            Показать тариф
          </Button>

          <Typography className="text-center" color="destructive" variant="p">
            *Стоимость указана за одного человека
          </Typography>
        </div>
      </form>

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
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={5000}
            />
            <TariffCard
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={500}
            />
            <TariffCard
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
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={5000}
            />
            <TariffCard
              className=""
              imageUrl="https://cataas.com/cat"
              period="15.11.2025 – 21.12.2025"
              price={500}
            />
            <TariffCard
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
