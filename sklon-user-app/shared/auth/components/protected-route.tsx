'use client';

// TODO: ВРЕМЕННО ОТКЛЮЧЕНО - раскомментировать перед продакшеном
// import { useRouter } from 'next/navigation';
// import { type ReactNode, useEffect } from 'react';
import { type ReactNode } from 'react';

import type { RoleCheck } from '../types';

// TODO: ВРЕМЕННО ОТКЛЮЧЕНО - раскомментировать перед продакшеном
// import { useAuth, useRole } from '../hooks';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: RoleCheck;
  redirectTo?: string;
  fallback?: ReactNode;
}

/**
 * Компонент для защиты роутов по авторизации и ролям
 *
 *
 * TODO: ВРЕМЕННО ОТКЛЮЧЕНО - включить авторизацию обратно перед продакшеном
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
export function ProtectedRoute({
  children,
  fallback: _fallback,
  redirectTo: _redirectTo = '/login',
  requiredRole: _requiredRole,
}: ProtectedRouteProps) {
  // TODO: ВРЕМЕННО ОТКЛЮЧЕНО - раскомментировать перед продакшеном
  // const { isAuthenticated, isLoading } = useAuth();
  // const hasRequiredRole = useRole(requiredRole || (() => true));
  // const router = useRouter();

  // useEffect(() => {
  //   if (!isLoading && !isAuthenticated) {
  //     router.push(redirectTo);
  //   }
  // }, [isAuthenticated, isLoading, redirectTo, router]);

  // if (isLoading) {
  //   return fallback || <div>Загрузка...</div>;
  // }

  // if (!isAuthenticated) {
  //   return fallback || null;
  // }

  // if (requiredRole && !hasRequiredRole) {
  //   return fallback || <div>Недостаточно прав доступа</div>;
  // }

  // Временно возвращаем children без проверок
  return <>{children}</>;
}
/* eslint-enable @typescript-eslint/no-unused-vars */
