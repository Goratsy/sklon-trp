import { useRouter } from 'next/navigation';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';

import { Button, Input, Label, Typography } from '@/shared/ui';

import { DrawerInputDate } from './components/drawerInputDate';
import { DrawerInputResort } from './components/drawerInputResort';
import { DrawerInputSport } from './components/drawerInputSport';
import { DrawerInputStudent } from './components/drawerInputStudent';
import { SearchFormData } from './searchForm.types';

// Обработчик отправки формы
const onSubmit: SubmitHandler<SearchFormData> = (data) => {
  console.group('Данные формы:');
  console.log(data);
  console.groupEnd();
};

export const SearchForm = () => {
  const router = useRouter();

  const methods = useForm<SearchFormData>({
    defaultValues: {
      bookingNumber: null,
      dateData: {
        date: null,
        endTime: null,
        startTime: null,
      },
      fullNameInstructor: '',
      fullNameStudent: '',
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

  const findInstructors = () => {
    handleSubmit(onSubmit)();

    router.push('/admin/findInstructorBy');
  };

  return (
    <FormProvider {...methods}>
      <div className="pt-top px-[25px] mb-[35px]" onSubmit={handleSubmit(onSubmit)}>
        <Typography className="text-center leading-none mb-5" color="primary" variant="h2">
          Поиск
        </Typography>

        <form className="flex flex-col gap-2.5">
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
                id="sample3"
                placeholder="Введите номер бронирования"
              />
            </div>
          </div>

          <DrawerInputDate />
          <DrawerInputResort />
          <div className="flex gap-2.5">
            <div className="flex-1">
              <DrawerInputStudent />
            </div>
            <div className="flex-1">
              <DrawerInputSport />
            </div>
          </div>
          <Button onClick={findInstructors}>Найти</Button>
        </form>
      </div>
    </FormProvider>
  );
};
