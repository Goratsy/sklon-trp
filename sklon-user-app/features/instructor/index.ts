// Общие страницы
export { InstructorDashboard } from './pages/dashboard';
export { InstructorHistory } from './pages/history';

// Общие компоненты
export { HistoryClassesList, UpcomingClassCard, UpcomingClassesList } from './shared/components';
export type { UpcomingClass } from './shared/components';

// Общие хуки
export { useHistoryClasses, useUpcomingClasses } from './shared/hooks';
