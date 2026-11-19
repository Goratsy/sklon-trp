import { FindInstructorByBasic, FindInstructorByLayout } from '@/features/admin/findInstructorBy';

/**
 *  Главная страница поиска инструктора с фильтром и строкой поиска. Сценарий "Администратор – Поиск занятия или профиля инструктора"
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function FindInstructorByPage() {
  return (
    <FindInstructorByLayout>
      <FindInstructorByBasic />
    </FindInstructorByLayout>
  );
}
