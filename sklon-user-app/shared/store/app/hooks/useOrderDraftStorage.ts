import { useCallback } from 'react';

import type { AppStorageState, OrderDraftStorage } from '../app.types';

type Params = {
  state: AppStorageState;
  setState: React.Dispatch<React.SetStateAction<AppStorageState>>;
  isAuthenticated: boolean;
};

export function useOrderDraftStorage({ isAuthenticated, setState, state }: Params) {
  const getOrderDraft = useCallback(() => {
    return state.orderDraft;
  }, [state.orderDraft]);

  const setOrderDraft = useCallback(
    (draft: OrderDraftStorage) => {
      if (isAuthenticated) return;

      setState((prev: AppStorageState) => ({
        ...prev,
        orderDraft: draft,
      }));
    },
    [isAuthenticated, setState],
  );

  const clearOrderDraft = useCallback(() => {
    setState((prev: AppStorageState) => {
      if (!prev.orderDraft) return prev;

      const next = { ...prev };
      delete next.orderDraft;
      return next;
    });
  }, [setState]);

  return {
    clearOrderDraft,
    getOrderDraft,
    setOrderDraft,
  };
}
