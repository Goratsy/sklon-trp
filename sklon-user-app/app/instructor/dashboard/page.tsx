import { InstructorDashboard } from '@/features/instructor/shared/dashboard';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница дашборда инструктора
 * Универсальная для открытого и закрытого инструктора
 * Разделение только в редактировании расписания
 *
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function InstructorDashboardPage() {
  // Временный обход авторизации для тестирования верстки
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    // В режиме разработки показываем дашборд без проверки авторизации
    return <InstructorDashboard />;
  }

  return (
    <ProtectedRoute requiredRole="Instructor">
      <InstructorDashboard />
    </ProtectedRoute>
  );
}
