// Общие страницы
export { InstructorDashboard } from './pages/dashboard';
export { InstructorHistory } from './pages/history';
export { InstructorIncome } from './pages/income';
export { InstructorSchedule } from './pages/schedule';
export { InstructorSettings } from './pages/settings';
export { TermsPage } from './pages/terms';

// Общие компоненты
export { HistoryClassesList, UpcomingClassCard, UpcomingClassesList } from './shared/components';
export type { UpcomingClass } from './shared/components';

// Общие хуки
export { useHistoryClasses, useUpcomingClasses } from './shared/hooks';
