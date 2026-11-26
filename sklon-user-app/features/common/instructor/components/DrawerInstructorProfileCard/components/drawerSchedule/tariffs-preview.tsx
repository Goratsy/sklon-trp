'use client';

import { FC } from 'react';

import type { TariffResponse } from '@/shared/api';

import { TariffCard } from '@/entities';
import { useInstructorTariffs } from '@/features/common/pages/LessonBookingSchedule/components/tariffs/hooks';
import TariffCardImage from '@/public/images/tariffPage/tariffCardImage.jpg';
import { Carousel, Typography } from '@/shared/ui';

interface TariffsPreviewProps {
  enabled: boolean;
  instructorId: number;
}

function groupTariffsByDuration(tariffs: TariffResponse[]): Record<string, TariffResponse[]> {
  const result: Record<string, TariffResponse[]> = {};

  for (const tariff of tariffs) {
    const duration = tariff.instructionDurationInMinutes;
    if (!duration) continue;

    const durationInHours = duration / 60;
    let durationKey: string;

    if (durationInHours === 1 || (durationInHours > 1 && durationInHours < 2)) {
      durationKey = `${durationInHours} час${durationInHours === 1 ? '' : 'а'}`;
    } else if (durationInHours >= 2 && durationInHours <= 4) {
      durationKey = `${durationInHours} часа`;
    } else if (durationInHours > 4 && durationInHours < 5) {
      durationKey = `${durationInHours} часа`;
    } else {
      durationKey = `${durationInHours} часов`;
    }

    if (!result[durationKey]) result[durationKey] = [];
    result[durationKey].push(tariff);
  }

  return result;
}

function formatPeriod(tariff: TariffResponse): string {
  if (!tariff.season) return '';
  const start = new Date(tariff.season.startDate ?? '').toLocaleDateString('ru-RU');
  const end = new Date(tariff.season.endDate ?? '').toLocaleDateString('ru-RU');
  return `${start} – ${end}`;
}

export const TariffsPreview: FC<TariffsPreviewProps> = ({ enabled, instructorId }) => {
  const { isLoading, tariffs } = useInstructorTariffs({
    enabled,
    instructorId,
  });

  const groupedTariffs = groupTariffsByDuration(tariffs);
  const hasTariffs = !isLoading && tariffs.length > 0 && Object.keys(groupedTariffs).length > 0;
  const noTariffs = !isLoading && tariffs.length === 0;

  if (isLoading) {
    return (
      <div className="py-6 text-center">
        <Typography color="secondary" variant="p">
          Загрузка...
        </Typography>
      </div>
    );
  }

  if (noTariffs) {
    return (
      <div className="py-6 text-center px-5">
        <Typography color="secondary" variant="p">
          У инструктора пока нет доступных тарифов
        </Typography>
      </div>
    );
  }

  if (!hasTariffs) return null;

  return (
    <div className="flex flex-col gap-6 px-5">
      {Object.entries(groupedTariffs).map(([duration, list]) => (
        <div key={duration}>
          <Typography className="text-center mb-2" color="primary" variant="h2">
            {duration}
          </Typography>
          <Carousel classNameSlide="max-w-[250px] last:pr-4" classNameSlideContainer="mb-[5px]">
            {list.map((tariff) => (
              <TariffCard
                amountClients={tariff.minClientsCount ?? 0}
                imageUrl={TariffCardImage.src}
                key={tariff.id}
                period={formatPeriod(tariff)}
                price={tariff.priceForPersonInRub || 0}
              />
            ))}
          </Carousel>
        </div>
      ))}
      <Typography className="text-center text-sm" color="secondary" variant="p">
        *Стоимость за одного человека
      </Typography>
    </div>
  );
};
