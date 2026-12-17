import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent } from 'react';
import { FormProvider, SubmitHandler, useForm, useWatch } from 'react-hook-form';

import { IS_DEV_MODE } from '@/features/common/common.utils';
import { useInstructorsCount } from '@/features/common/instructor/hooks';
import { SearchInstructorFilterDrawers } from '@/features/common/instructorForms/components/SearchInstructorFilterDrawers';
import { getSearchFormStateFromValues } from '@/features/common/instructorForms/helpers';
import { buildSearchQuery } from '@/features/common/instructorForms/query';
import { SearchFormData } from '@/features/common/instructorForms/types';
import { trackGoal } from '@/shared/analytics/metrica';
import { useUser } from '@/shared/store/auth';
import { useInstructorSearchStorage } from '@/shared/store/session';
import { Button, Input, Typography } from '@/shared/ui';

import { getButtonLabel } from '../../../../instructorForms/utils';
import {
  getNormalizedSearchFormValues,
  getRedirectPathByUserRole,
} from './search-instructor-form.helpers';

export const SearchInstructorForm = () => {
  const router = useRouter();
  const userData = useUser();

  // Получаем данные из стораджа для применения дефолтных значений
  const { getInstructorSearch, setInstructorSearch } = useInstructorSearchStorage();
  const defaultValues = getNormalizedSearchFormValues(getInstructorSearch());

  const methods = useForm<SearchFormData>({
    defaultValues,
  });

  const { handleSubmit, register } = methods;
  const formData = useWatch<SearchFormData>({
    control: methods.control,
  }) as SearchFormData;

  const values = useWatch<SearchFormData>({
    control: methods.control,
    defaultValue: defaultValues,
  });

  const { isAnyFilterFilled, isInstructorFilled } = getSearchFormStateFromValues({
    values: values as SearchFormData,
  });

  // Запрос на получение количества инструкторов
  const { count, isLoading: isLoadingInstructorCount } = useInstructorsCount(formData);

  const submitAndRedirect: SubmitHandler<SearchFormData> = (data) => {
    const redirectPath = getRedirectPathByUserRole(userData?.role);

    if (IS_DEV_MODE) {
      console.group('Данные формы:');
      console.log(data);
      console.groupEnd();
    }

    // Сохраняем значения формы для будущих дефолтных значений
    setInstructorSearch(data);

    if (userData?.role !== 'Admin') trackGoal('search_started');

    const qs = buildSearchQuery(data);
    router.push(qs ? `${redirectPath}?${qs}` : redirectPath);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSubmit(submitAndRedirect)();
  };

  return (
    <FormProvider {...methods}>
      <div className="pt-top px-[25px] mb-[35px]">
        <Typography className="text-center leading-none mb-[35px]" color="primary" variant="h2">
          Будь на склоне!
        </Typography>

        <form className="flex flex-col gap-2.5">
          <div className="flex rounded-xl w-full">
            <div className="flex-1">
              <Input
                disabled={isAnyFilterFilled && !isInstructorFilled}
                {...register('instructor')}
                className="w-full rounded-r-none"
                placeholder="Поиск инструктора"
              />
            </div>
            <Button
              className="flex-none w-[42px] h-10 p-0 rounded-l-none text-secondary bg-white border border-input border-l-0 shadow-none duration-200 ease-in-out focus:bg-primary hover:bg-primary hover:border-primary hover:text-white active:opacity-80 disabled:bg-secondary-gray-light/50 disabled:text-accent-foreground"
              disabled={isAnyFilterFilled}
              onClick={handleFormSubmit}
              variant="ghost"
            >
              <Search className="size-4" />
            </Button>
          </div>

          <SearchInstructorFilterDrawers disableFilters={isInstructorFilled} />

          <Button
            disabled={isInstructorFilled || isLoadingInstructorCount}
            onClick={handleFormSubmit}
          >
            {getButtonLabel(count, isLoadingInstructorCount)}
          </Button>
        </form>
      </div>
    </FormProvider>
  );
};
