import { InstructorIncomeStatistics } from '@/features/instructor/pages/income/instructor-income-statistics';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница статистики доходов инструктора за выбранный период
 * Показывает детальную статистику за выбранный период
 *
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function InstructorIncomeStatisticsPage() {
  // Временный обход авторизации для тестирования верстки
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    // В режиме разработки показываем страницу статистики без проверки авторизации
    return <InstructorIncomeStatistics />;
  }

  return (
    <ProtectedRoute requiredRole="Instructor">
      <InstructorIncomeStatistics />
    </ProtectedRoute>
  );
}
