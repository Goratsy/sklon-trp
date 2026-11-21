'use client';

import { FC, PropsWithChildren } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { OrderDraftFormValues } from './types';

interface OrderFormProviderProps extends PropsWithChildren {
  initialValues: OrderDraftFormValues;
}

export const OrderFormProvider: FC<OrderFormProviderProps> = ({ children, initialValues }) => {
  const methods = useForm<OrderDraftFormValues>({
    defaultValues: initialValues,
    mode: 'onChange',
  });

  return <FormProvider {...methods}>{children}</FormProvider>;
};
