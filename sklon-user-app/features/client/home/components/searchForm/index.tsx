import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent } from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';

import { Button, Input, Typography } from '@/shared/ui';

import { DrawerInputDate } from './components/drawerInputDate';
import { DrawerInputResort } from './components/drawerInputResort';
import { DrawerInputSport } from './components/drawerInputSport';
import { DrawerInputStudent } from './components/drawerInputStudent';
import { buildSearchQuery } from './searchForm.helpers';
import { SearchFormData } from './searchForm.types';

const isDevMode = process.env.NODE_ENV === 'development';

export const SearchForm = () => {
  const router = useRouter();

  const methods = useForm<SearchFormData>({
    defaultValues: {
      dateData: {
        date: null,
        duration: null,
        endTime: null,
        startTime: null,
      },
      instructor: '',
      resort: '',
      sport: '',
      students: {
        adults: 0,
        children: 0,
        type: 'none',
      },
    },
  });

  const { handleSubmit, register } = methods;

  const submitAndRedirect: SubmitHandler<SearchFormData> = (data) => {
    if (isDevMode) {
      console.group('Данные формы:');
      console.log(data);
      console.groupEnd();
    }

    const qs = buildSearchQuery(data);
    router.push(qs ? `/client/search/instructors?${qs}` : '/client/search/instructors');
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
                {...register('instructor')}
                className="w-full rounded-r-none"
                placeholder="Поиск инструктора"
              />
            </div>
            <Button
              className="flex-none w-[42px] h-10  p-0 rounded-l-none text-secondary bg-white border border-input border-l-0 shadow-none duration-200 ease-in-out focus:bg-primary hover:bg-primary hover:border-primary hover:text-white active:opacity-80"
              onClick={handleFormSubmit}
              variant="ghost"
            >
              <Search className="size-4 " />
            </Button>
          </div>
          <DrawerInputDate />
          <DrawerInputResort />
          <div className="flex gap-2.5">
            <div className="flex-1">
              <DrawerInputSport />
            </div>
            <div className="flex-1">
              <DrawerInputStudent />
            </div>
          </div>
          <Button onClick={handleFormSubmit}>Показать инструктора</Button>
        </form>
      </div>
    </FormProvider>
  );
};
