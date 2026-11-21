import { OrderDraftFormValues } from './types';

// export const DEFAULT_ORDER_FORM: OrderDraftFormValues = {
//   instructorId: 0,
//   lessons: [{}],
//   meetingPlaceId: undefined,
//   resortId: 1,
// };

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
