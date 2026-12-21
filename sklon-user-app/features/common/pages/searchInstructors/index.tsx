'use client';

import { Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

// import { IS_DEV_MODE } from '@/features/common/common.utils';
import { DEFAULT_SEARCH_FORM_DATA } from '@/features/common/instructorForms/constants';
import { isSameDate } from '@/features/common/instructorForms/helpers';
import { parseSearchParamsToForm } from '@/features/common/instructorForms/query';
import { MapToCardArg, SearchFormData } from '@/features/common/instructorForms/types';
import { useInstructorSearchStorage } from '@/shared/store/session';
import { Button, Input, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

import type { InstructorFilterMappedResponse } from './search-instructor.types';

import { buildUserPhotoUrl } from '../../common.utils';
import { DrawerInstructorProfileCard } from '../../instructor/components/DrawerInstructorProfileCard';
import { DrawerFilter } from './components/drawerFilter';
import { formatDateToDisplay, TWO_WEEK_DATES } from './search-instructor.helpers';
import { useInstructorsByFilter } from './search-instructor.hooks';

export const SearchInstructors = () => {
  const [appliedFilter, setAppliedFilter] = useState<SearchFormData | null>(null);

  const searchParams = useSearchParams();
  const qs = useMemo(() => searchParams.toString(), [searchParams]);

  const methods = useForm<SearchFormData>({ defaultValues: DEFAULT_SEARCH_FORM_DATA });
  const { getValues, handleSubmit, register, reset, setValue } = methods;

  // Запрос на получение инструкторов по фильтру
  const mapToCard = useCallback(
    (x: MapToCardArg): InstructorFilterMappedResponse => ({
      ...x,
      imageURL: buildUserPhotoUrl(x.instructorId) ?? '',
    }),
    [],
  );

  const {
    data: instructors,
    isError,
    isLoading,
  } = useInstructorsByFilter<InstructorFilterMappedResponse>({
    filter: appliedFilter,
    mapToCard,
  });

  const { setInstructorSearch } = useInstructorSearchStorage();

  // Выбор даты из списка кнопок
  const selectedDate = useWatch({
    control: methods.control,
    name: 'dateData.date',
  });

  const changeDate = (date: Date) => {
    setValue('dateData.date', date, { shouldValidate: true });

    const formValues = getValues();

    setInstructorSearch(formValues);
    setAppliedFilter(formValues);
  };

  // Функция применение фильтра
  const submitApplyFilter = () => {
    handleSubmit((data) => {
      setInstructorSearch(data);
      setAppliedFilter({ ...data, instructor: '' });
    })();
  };

  const submitNameFilter = () => {
    handleSubmit((data) => {
      setInstructorSearch(data);
      setAppliedFilter(data);
    })();
  };

  // init из query + автозапрос
  useEffect(() => {
    const partial = parseSearchParamsToForm(new URLSearchParams(qs));

    const nextValues: SearchFormData = {
      ...DEFAULT_SEARCH_FORM_DATA,
      ...partial,
      dateData: { ...DEFAULT_SEARCH_FORM_DATA.dateData, ...partial.dateData },
      students: { ...DEFAULT_SEARCH_FORM_DATA.students, ...partial.students },
    };

    reset(nextValues);

    queueMicrotask(() => {
      setAppliedFilter(nextValues);
    });
  }, [qs, reset]);

  const shouldShowTextNotFound = !isLoading && instructors.length === 0 && !isError;
  const shouldShowDrawerCards = !isLoading && instructors.length > 0;

  return (
    <FormProvider {...methods}>
      <section className="relative pt-top pb-bottom-padding max-w-maximum mx-auto no-scrollbar">
        <Typography className="block text-center leading-none mb-3" color="primary" variant="h2">
          Выберете инструктора
        </Typography>

        <div className="pr-5">
          <div className="flex items-center gap-[13px]">
            <BackLink className="shrink-0" />

            <div className="flex rounded-xl w-full shrink">
              <div className="flex-1">
                <Input
                  {...register('instructor')}
                  className="w-full rounded-[10px] rounded-r-none h-[27px]"
                  placeholder="Поиск инструктора"
                />
              </div>

              <Button
                className="flex-none w-[42px] h-[27px] rounded-[10px] p-0 rounded-l-none text-secondary bg-white border border-input border-l-0 shadow-none duration-200 ease-in-out focus:bg-primary hover:bg-primary hover:border-primary hover:text-white active:opacity-80"
                disabled={isLoading}
                onClick={() => void submitNameFilter()}
                variant="ghost"
              >
                <Search className="size-4" />
              </Button>
            </div>
            <DrawerFilter updateFilter={() => void submitApplyFilter()} />
          </div>
        </div>

        <div className="px-5 py-5 flex gap-[5px] overflow-x-auto no-scrollbar">
          {TWO_WEEK_DATES.map((date, index) => {
            const isSelected = isSameDate(date, selectedDate);

            return (
              <Button
                className={`
                  text-white bg-button-primary font-light text-sm px-3.5 py-2 shadow-sm
                  transition-all duration-200 ease-in-out
                  ${isSelected ? 'bg-white text-black' : ''}
                `}
                key={index}
                onClick={() => changeDate(date)}
                size="xs"
                variant="custom"
              >
                {formatDateToDisplay(date)}
              </Button>
            );
          })}
        </div>

        <div className="flex flex-col gap-[15px] px-5">
          {shouldShowDrawerCards &&
            instructors.map((item) => (
              <DrawerInstructorProfileCard data={item} key={String(item.instructorId)} query={qs} />
            ))}

          {isLoading && <SpinnerLogo className="size-9 mx-auto" />}

          {!isLoading && isError && (
            <Typography className="text-center" color="greyLight" variant="p">
              Не удалось загрузить инструкторов. Попробуйте повторить поиск.
            </Typography>
          )}

          {shouldShowTextNotFound && (
            <Typography className="text-center" color="greyLight" variant="p">
              Инструкторы не найдены по выбранным фильтрам
            </Typography>
          )}
        </div>
      </section>
    </FormProvider>
  );
};
