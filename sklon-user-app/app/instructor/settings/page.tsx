import { InstructorSettings } from '@/features/instructor';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница настроек инструктора
 * Позволяет редактировать профиль, тарифы и другие настройки
 *
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function InstructorSettingsPage() {
  // Временный обход авторизации для тестирования верстки
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    // В режиме разработки показываем страницу настроек без проверки авторизации
    return <InstructorSettings />;
  }

  return (
    <ProtectedRoute requiredRole="Instructor">
      <InstructorSettings />
    </ProtectedRoute>
  );
}
