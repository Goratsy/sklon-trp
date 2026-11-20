import { InstructorHistory } from '@/features/instructor';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница истории занятий инструктора
 * Показывает прошедшие занятия инструктора
 *
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function InstructorHistoryPage() {
  // Временный обход авторизации для тестирования верстки
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    // В режиме разработки показываем страницу истории без проверки авторизации
    return <InstructorHistory />;
  }

  return (
    <ProtectedRoute requiredRole="Instructor">
      <InstructorHistory />
    </ProtectedRoute>
  );
}
