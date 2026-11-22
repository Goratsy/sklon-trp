import { OrderAddClientRequest } from '@/shared/api';

type HandleAddClientParams = {
  payload: OrderAddClientRequest;
  addClient: (payload: OrderAddClientRequest) => Promise<void>;
};

export const handleAddClient = async ({
  addClient,
  payload,
}: HandleAddClientParams): Promise<void> => {
  await addClient(payload);
};

// ФИО -> Имя
export const getFirstNameOfClientName = (clientName: string): string => {
  return clientName.trim().split(' ')[1] ?? '';
};

// ФИО -> Фамилия
export const getLastNameOfClientName = (clientName: string): string => {
  return clientName.trim().split(' ')[0] ?? '';
};
