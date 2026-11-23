import { memo } from 'react';

import { Button } from '@/shared/ui';

type PageType = 'schedule' | 'tariffs';

interface PageToggleButtonsProps {
  page: PageType;
  setPage: (page: PageType) => void;
}

const stylePrimaryButton = 'bg-primary text-white text-[13px]';
const styleGhostButton = 'bg-white text-primary text-[13px] border border-secondary';

const PageToggleButtonsComponent = ({ page, setPage }: PageToggleButtonsProps) => {
  return (
    <div className="pt-2.5 pb-[15px] shrink-0">
      <div className="flex gap-[5px] px-[78px]">
        <Button
          className={page === 'schedule' ? stylePrimaryButton : styleGhostButton}
          onClick={() => setPage('schedule')}
          size="md"
          variant="custom"
        >
          Расписание
        </Button>
        <Button
          className={page === 'tariffs' ? stylePrimaryButton : styleGhostButton}
          onClick={() => setPage('tariffs')}
          size="md"
          variant="custom"
        >
          Тарифы
        </Button>
      </div>
    </div>
  );
};

// Мемоизируем компонент
export const PageToggleButtons = memo(PageToggleButtonsComponent);
