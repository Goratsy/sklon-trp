import { OrderDraftFormValues } from './types';

export const CREATE_DEFAULT_ORDER_FORM = (
  instructorId: number,
  clientName: string,
): OrderDraftFormValues => {
  return {
    instructorId,
    lessons: [
      {
        clientsNames: [clientName],
      },
    ],
    meetingPlaceId: undefined,
    resortId: 1,
  };
};
