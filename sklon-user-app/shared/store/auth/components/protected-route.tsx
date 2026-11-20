'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

import type { RoleCheck } from '../types';

import { useAuth, useRole } from '../hooks';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: RoleCheck;
  redirectTo?: string;
  fallback?: ReactNode;
}

/**
 * Компонент для защиты роутов по авторизации и ролям
 */
export function ProtectedRoute({
  children,
  fallback,
  redirectTo = '/login',
  requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const hasRequiredRole = useRole(requiredRole || (() => true));
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Сохраняем текущий URL для редиректа после авторизации
      if (pathname && pathname !== '/login' && pathname !== '/register') {
        sessionStorage.setItem('returnUrl', pathname);
      }
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, redirectTo, router, pathname]);

  if (isLoading) {
    return fallback || <div>Загрузка...</div>;
  }

  if (!isAuthenticated) {
    return fallback || null;
  }

  if (requiredRole && !hasRequiredRole) {
    return fallback || <div>Недостаточно прав доступа</div>;
  }

  return <>{children}</>;
}
