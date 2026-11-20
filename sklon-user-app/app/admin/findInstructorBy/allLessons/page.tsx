import { FindInstructorByLayout, FindInstructorByLessons } from '@/features/admin/findInstructorBy';

/**
 * Страница поиска инструктора по занятиям
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function FindInstructorByLessonsPage() {
  return (
    <FindInstructorByLayout>
      <FindInstructorByLessons />
    </FindInstructorByLayout>
  );
}
