import {
  ExtensiveSearchResultBasic,
  ExtensiveSearchResultLayout,
} from '@/features/admin/extensiveSearchResult';

/**
 *  Главная страница поиска инструктора с фильтром и строкой поиска. Сценарий "Администратор – Поиск занятия или профиля инструктора"
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function ExtensiveSearchResult() {
  return (
    <ExtensiveSearchResultLayout>
      <ExtensiveSearchResultBasic />
    </ExtensiveSearchResultLayout>
  );
}
