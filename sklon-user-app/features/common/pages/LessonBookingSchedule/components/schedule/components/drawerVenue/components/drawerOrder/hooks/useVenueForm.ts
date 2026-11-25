import { useState } from 'react';

export interface VenueFormState {
  privacyPolicy: boolean;
  rulesCheck: boolean;
  clientName: string;
  clientPhone: string;
}

export interface UseVenueFormResult {
  formState: VenueFormState;
  isFormValid: boolean;
  setClientName: (value: string) => void;
  setClientPhone: (value: string) => void;
  setPrivacyPolicy: (value: boolean) => void;
  setRulesCheck: (value: boolean) => void;
}

export const useVenueForm = (
  defaultPhone: string,
  defaultName: string,
  isAdmin: boolean,
  isAuthenticated: boolean,
): UseVenueFormResult => {
  const [formState, setFormState] = useState<VenueFormState>({
    clientName: defaultName,
    clientPhone: defaultPhone,
    privacyPolicy: isAuthenticated,
    rulesCheck: isAuthenticated,
  });

  const setPrivacyPolicy = (value: boolean) => {
    setFormState((prev) => ({ ...prev, privacyPolicy: value }));
  };

  const setRulesCheck = (value: boolean) => {
    setFormState((prev) => ({ ...prev, rulesCheck: value }));
  };

  const setClientName = (value: string) => {
    setFormState((prev) => ({ ...prev, clientName: value }));
  };

  const setClientPhone = (value: string) => {
    setFormState((prev) => ({ ...prev, clientPhone: value }));
  };

  const isFormValid =
    (formState.privacyPolicy || isAdmin) &&
    (formState.rulesCheck || isAdmin) &&
    formState.clientName.trim() !== '' &&
    formState.clientPhone.trim() !== '';

  return {
    formState,
    isFormValid,
    setClientName,
    setClientPhone,
    setPrivacyPolicy,
    setRulesCheck,
  };
};
