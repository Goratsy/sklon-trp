import {
  ExtensiveSearchResultLayout,
  ExtensiveSearchResultProfiles,
} from '@/features/admin/extensiveSearchResult';

/**
 * Страница поиска инструктора по профилям
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function FindInstructorByProfilesPage() {
  return (
    <ExtensiveSearchResultLayout>
      <ExtensiveSearchResultProfiles />
    </ExtensiveSearchResultLayout>
  );
}
