'use client';

import { useCallback, useMemo, useState } from 'react';

import { api } from '@/shared/api';
import { authStorage, normalizePhoneNumber } from '@/shared/auth';
import { User, useSetAuthenticated, useSetTokens, useUpdateUser } from '@/shared/store/auth';

import { useApprovePhone } from './use-approve-phone';
import { useClientLogin } from './use-client-login';
import { useCreatePhoneApproval } from './use-create-phone-approval';
import { useIsClientExisting } from './use-is-client-existing';
import { useRegisterClient } from './use-register-client';

export type AuthFlowStatus =
  | 'idle'
  | 'creatingApproval'
  | 'awaitingCode'
  | 'verifyingCode'
  | 'checkingClient'
  | 'registering'
  | 'loggingIn'
  | 'success'
  | 'error';

export const usePhoneAuth = () => {
  const [status, setStatus] = useState<AuthFlowStatus>('idle');
  const [errorText, setErrorText] = useState<string | null>(null);

  const [approvalId, setApprovalId] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);

  const { createPhoneApproval } = useCreatePhoneApproval();
  const { approvePhone } = useApprovePhone();
  const { checkClient } = useIsClientExisting();
  const { registerClient } = useRegisterClient();
  const { loginClient } = useClientLogin();
  const setAuthenticated = useSetAuthenticated();
  const setTokens = useSetTokens();
  const updateUser = useUpdateUser();

  const startPhoneAuth = useCallback(
    async (rawPhone: string) => {
      try {
        setErrorText(null);
        setStatus('creatingApproval');

        const normalizedPhone = normalizePhoneNumber(rawPhone);

        const approvalId = await createPhoneApproval({
          phoneNumber: normalizedPhone,
        });

        if (!approvalId) {
          throw new Error('Approval id was not returned');
        }

        setPhone(normalizedPhone);
        setApprovalId(approvalId);

        setStatus('awaitingCode');
      } catch {
        setStatus('error');
        setErrorText('Не удалось отправить код подтверждения. Попробуйте ещё раз.');
      }
    },
    [createPhoneApproval],
  );

  const verifyCode = useCallback(
    async (code: string, firstName?: string, lastName?: string) => {
      if (!approvalId || !phone) return;

      try {
        setErrorText(null);
        setStatus('verifyingCode');

        await approvePhone({
          approvalCode: Number(code),
          approvalId,
          phoneNumber: phone,
        });

        setStatus('checkingClient');

        const isClientExistingStatus = await checkClient({
          approvalId: approvalId,
          phoneNumber: phone,
        });

        if (isClientExistingStatus === 'isExisted') {
          setStatus('loggingIn');

          const { data, status } = await loginClient({
            approvalId,
            phoneNumber: phone,
          });

          if (status >= 200 && status < 300) {
            const tokens = {
              accessToken: data?.accessToken ?? '',
            };
            const expiresInMinutes = data?.expiresInMinutes ?? 0;
            const isAuthenticated = true;

            // Сохраняем токен доступа и тд
            authStorage.setAccessToken(tokens.accessToken);
            authStorage.setTokenExpiresAt(expiresInMinutes);

            // Получаем данные текущего пользователя
            const currentUser = await api.users.getCurrent();
            const userResponse = currentUser.data;
            const userData: User = {
              email: userResponse?.email ?? undefined,
              firstName: userResponse?.firstName ?? undefined,
              id: userResponse?.id ?? -1,
              lastName: userResponse?.lastName ?? undefined,
              phoneNumber: userResponse?.phoneNumber,
              role: userResponse?.role,
            };

            // Сохраняем данные пользователя
            authStorage.setUser(userData);

            // Изменения глобального состояния авторизации (контекст/стейтменеждер)
            setAuthenticated(isAuthenticated);
            setTokens(tokens);
            updateUser(userData);

            // Обновляем статусы
            setStatus('success');
          } else {
            throw new Error('Login failed');
          }
        } else if (isClientExistingStatus === 'notFound') {
          if (!firstName || !lastName) {
            throw new Error('Name is required for registration');
          }

          setStatus('registering');

          const { data, status } = await registerClient({
            approvalId,
            firstName,
            lastName,
            phoneNumber: phone,
          });

          if (status >= 200 && status < 300) {
            const tokens = {
              accessToken: data?.accessToken ?? '',
            };
            const expiresInMinutes = data?.expiresInMinutes ?? 0;
            const isAuthenticated = true;

            // Сохраняем токен доступа и тд
            authStorage.setAccessToken(tokens.accessToken);
            authStorage.setTokenExpiresAt(expiresInMinutes);

            // Получаем данные текущего пользователя
            const currentUser = await api.users.getCurrent();
            const userResponse = currentUser.data;
            const userData: User = {
              email: userResponse?.email ?? undefined,
              firstName: userResponse?.firstName ?? undefined,
              id: userResponse?.id ?? -1,
              lastName: userResponse?.lastName ?? undefined,
              phoneNumber: userResponse?.phoneNumber,
              role: userResponse?.role,
            };

            // Сохраняем данные пользователя
            authStorage.setUser(userData);

            // Изменения глобального состояния авторизации (контекст/стейтменеждер)
            setAuthenticated(isAuthenticated);
            setTokens(tokens);
            updateUser(userData);

            // Обновляем статусы
            setStatus('success');
          } else {
            throw new Error('Register failed');
          }
        }
      } catch {
        setStatus('error');
        setErrorText('Код подтверждения неверный или истёк. Попробуйте ещё раз.');
      }
    },
    [
      approvalId,
      phone,
      approvePhone,
      checkClient,
      loginClient,
      registerClient,
      //   setIsAuthenticated,
      //   setUserData,
      setAuthenticated,
      setTokens,
      updateUser,
    ],
  );

  const statusText = useMemo(() => {
    switch (status) {
      case 'creatingApproval': {
        return 'Отправляем код подтверждения...';
      }

      case 'awaitingCode': {
        return 'Введите код из SMS';
      }

      case 'verifyingCode': {
        return 'Проверяем код...';
      }

      case 'checkingClient': {
        return 'Проверяем пользователя...';
      }

      case 'registering': {
        return 'Создаём аккаунт...';
      }

      case 'loggingIn': {
        return 'Выполняем вход...';
      }

      case 'success': {
        return 'Авторизация выполнена';
      }

      default: {
        return '';
      }
    }
  }, [status]);

  const isLoading =
    status === 'creatingApproval' ||
    status === 'verifyingCode' ||
    status === 'checkingClient' ||
    status === 'registering' ||
    status === 'loggingIn';

  return {
    errorText,
    isLoading,
    startPhoneAuth,
    status,
    statusText,
    verifyCode,
  };
};
