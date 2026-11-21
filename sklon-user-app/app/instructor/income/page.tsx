import { InstructorIncome } from '@/features/instructor';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница доходов инструктора
 * Показывает статистику доходов и графики
 *
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function InstructorIncomePage() {
  // Временный обход авторизации для тестирования верстки
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    // В режиме разработки показываем страницу доходов без проверки авторизации
    return <InstructorIncome />;
  }

  return (
    <ProtectedRoute requiredRole="Instructor">
      <InstructorIncome />
    </ProtectedRoute>
  );
}
