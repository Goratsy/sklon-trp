import { useRouter } from 'next/navigation';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';

import { SearchInstructorFilterDrawers } from '@/features/common/instructorForms/components/SearchInstructorFilterDrawers';
import { DEFAULT_EXTENSIVE_SEARCH_FORM_DATA } from '@/features/common/instructorForms/constants';
import { getNormalizedSearchExtensiveFormValues } from '@/features/common/instructorForms/helpers';
import { useSportNameToId } from '@/features/common/instructorForms/hooks';
import { mapExtensiveFormToQuery } from '@/features/common/instructorForms/query';
import { ExtensiveSearchFormData } from '@/features/common/instructorForms/types';
import { useInstructorSearchStorage } from '@/shared/store/session';
import { Button, Input, Label, Typography } from '@/shared/ui';

export const ExtensiveSearchForm = () => {
  const router = useRouter();
  const getSportNameToId = useSportNameToId();

  // Получаем данные из стораджа для применения дефолтных значений
  const {
    clearInstructorExtensiveSearch,
    getInstructorExtensiveSearch,
    setInstructorExtensiveSearch,
  } = useInstructorSearchStorage();
  const defaultValues = getNormalizedSearchExtensiveFormValues(getInstructorExtensiveSearch());

  const methods = useForm<ExtensiveSearchFormData>({ defaultValues });

  const { handleSubmit, register, reset } = methods;

  const onSubmit: SubmitHandler<ExtensiveSearchFormData> = (data) => {
    const query = mapExtensiveFormToQuery(data, getSportNameToId);

    const searchParams = new URLSearchParams();

    for (const key of Object.keys(query) as Array<keyof typeof query>) {
      const value = query[key];

      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    }

    setInstructorExtensiveSearch(data);

    const finalQuery = searchParams.toString();
    router.push(`/admin/extensiveSearchResult?${finalQuery}`);
  };

  const resetForm = () => {
    clearInstructorExtensiveSearch();
    reset(DEFAULT_EXTENSIVE_SEARCH_FORM_DATA);
  };

  return (
    <FormProvider {...methods}>
      <div className="pt-top px-[25px] mb-[35px]" onSubmit={handleSubmit(onSubmit)}>
        <Typography className="text-center leading-none mb-5" color="primary" variant="h2">
          Расширенный поиск
        </Typography>

        <form className="flex flex-col gap-2.5" onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-[15px]">
            <div>
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample1">
                ФИО инструктора
              </Label>
              <Input
                {...register('fullNameInstructor')}
                id="sample1"
                placeholder="Введите ФИО инструктора"
              />
            </div>

            <div>
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample2">
                ФИО клиента
              </Label>
              <Input
                {...register('fullNameStudent')}
                id="sample2"
                placeholder="Введите ФИО клиента"
              />
            </div>

            <div>
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample3">
                Номер бронирования
              </Label>
              <Input
                {...register('bookingNumber')}
                className="no-arrows"
                id="sample3"
                placeholder="Введите номер бронирования"
                type="number"
              />
            </div>
          </div>

          <SearchInstructorFilterDrawers disableFilters={false} shouldDisplayDuration={false} />

          <div className="flex gap-2.5 justify-center items-center">
            <Button className="text-button-blue" onClick={resetForm} type="button" variant="ghost">
              Очистить
            </Button>

            <Button type="submit">Найти</Button>
          </div>
        </form>
      </div>
    </FormProvider>
  );
};
