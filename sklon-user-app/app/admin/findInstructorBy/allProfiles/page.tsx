import {
  FindInstructorByLayout,
  FindInstructorByProfiles,
} from '@/features/admin/findInstructorBy';

/**
 * Страница поиска инструктора по профилям
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function FindInstructorByProfilesPage() {
  return (
    <FindInstructorByLayout>
      <FindInstructorByProfiles />
    </FindInstructorByLayout>
  );
}
