import { HttpValidationProblemDetails, OrderPreviewResponse } from '@/shared/api/client';

export type BadResponseData = HttpValidationProblemDetails | string | undefined;
export type SuccessResponseData = OrderPreviewResponse | undefined;

export interface ApiHookBase {
  isLoading: boolean;
  error: Error | null;
  status: number;
}

export interface ApiMutationHook<TVariables = void> extends ApiHookBase {
  execute: (variables: TVariables) => Promise<void>;
}
