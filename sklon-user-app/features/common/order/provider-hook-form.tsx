'use client';

import { FC, PropsWithChildren } from 'react';
import { FormProvider, UseFormReturn } from 'react-hook-form';

import { OrderDraftFormValues } from './types';

interface OrderFormProviderProps extends PropsWithChildren {
  methods: UseFormReturn<OrderDraftFormValues>;
}

export const OrderFormProvider: FC<OrderFormProviderProps> = ({ children, methods }) => {
  return <FormProvider {...methods}>{children}</FormProvider>;
};
