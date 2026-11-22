import {
  ExtensiveSearchResultLayout,
  ExtensiveSearchResultLessons,
} from '@/features/admin/extensiveSearchResult';

/**
 * Страница поиска инструктора по занятиям
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function FindInstructorByLessonsPage() {
  return (
    <ExtensiveSearchResultLayout>
      <ExtensiveSearchResultLessons />
    </ExtensiveSearchResultLayout>
  );
}
