'use client';

import { useAppStorage } from '@/shared/store/app';

import {
  DrawerInputDate,
  DrawerInputResort,
  DrawerInputSport,
  DrawerInputStudent,
} from './components';

type FiltersDrawersProps = {
  disableFilters: boolean;
  shouldDisplayDuration?: boolean;
};

/**
 * Компонент с выдвижными фильтрами (дроверы) для поиска инструкторов
 * используется в форме поиска инструкторов на главной странице клиента (/client, /admin)
 * и на странице поиска инструкторов (/client/search/instructors, /admin/search/instructors)
 **/
export const SearchInstructorFilterDrawers = ({
  disableFilters,
  shouldDisplayDuration = true,
}: FiltersDrawersProps) => {
  const {
    state: { resorts, sports },
  } = useAppStorage();

  return (
    <div className="flex flex-col gap-2.5">
      <DrawerInputDate disabledInput={disableFilters} isExtensiveForm={!shouldDisplayDuration} />
      <DrawerInputResort disabledInput={disableFilters} resorts={resorts ?? []} />
      <div className="flex gap-2.5">
        <div className="flex-1">
          <DrawerInputStudent disabledInput={disableFilters} />
        </div>
        <div className="flex-1">
          <DrawerInputSport disabledInput={disableFilters} sports={sports ?? []} />
        </div>
      </div>
    </div>
  );
};
