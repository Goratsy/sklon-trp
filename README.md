# Sklon Next

Монорепозиторий с frontend Sklon

## Полезные внешние ссылки для старта работы

- [Фигма с дизайном](https://www.figma.com/design/82YEMzY2kyQGiHNsQD3dGG/Untitled?node-id=0-1&p=f&t=xTtjITaRJe4jEjop-0)
- [Swagger](https://api.test.sklon.app/swagger/index.html)
- [Доска с планированием задач](https://app.weeek.net/ws/829534/project/1/board/2)

## Установка

```bash
npm install
```

## Разработка

### Запуск приложения

```bash
npm run dev
```

Приложение будет доступно по адресу [http://localhost:3000](http://localhost:3000)

### Другие команды

- `npm run build` - сборка production версии
- `npm run start` - запуск production версии
- `npm run lint` - проверка кода линтером
- `npm run lint:fix` - автоматическое исправление ошибок линтинга
- `npm run format` - форматирование кода
- `npm run format:check` - проверка форматирования
- `npm run storybook` - запуск Storybook
- `npm run build-storybook` - сборка Storybook
- `npm run generate:api` - генерация API клиента из OpenAPI спецификации
- `npm run commit` - интерактивное создание коммита с помощью better-commits
- `npm run install:hooks` - установка git hooks (lefthook)

## Структура проекта

```
sklon-next/
├── sklon-user-app/     # Next.js приложение для пользователей
├── docs/               # Документация проекта
├── lefthook.yml        # Конфигурация pre-commit хуков
├── eslint.config.mjs   # Общая конфигурация ESLint для всех workspaces
├── .prettierrc.json    # Общая конфигурация Prettier для всех workspaces
├── .eslintignore       # Игнорируемые файлы для ESLint
└── .prettierignore     # Игнорируемые файлы для Prettier
```

## Конфигурация

Проект использует общие конфигурации ESLint и Prettier для всех workspaces:

- **ESLint**: `eslint.config.mjs` в корне проекта
  - [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) - правила для улучшения качества кода
  - [eslint-plugin-perfectionist](https://github.com/azat-io/eslint-plugin-perfectionist) - автоматическая сортировка импортов, объектов, JSX props и других элементов
  - [eslint-plugin-storybook](https://github.com/storybookjs/eslint-plugin-storybook) - правила для Storybook
- **Prettier**: `.prettierrc.json` в корне проекта

Все workspaces автоматически используют эти конфигурации.

## Коммиты

Проект использует [better-commits](https://github.com/Everduin94/better-commits) для создания коммитов в формате [Conventional Commits](https://www.conventionalcommits.org/).

Используйте команду `npm run commit` для интерактивного создания коммитов.

Подробнее о соглашении по коммитам в [документации](./docs/dev/COMMIT_CONVENTIONS.md).

## Pre-commit хуки

Проект использует [Lefthook](https://github.com/evilmartians/lefthook) для автоматической проверки и форматирования кода перед каждым коммитом. Подробнее в [документации](./docs/dev/PRE_COMMIT_HOOKS.md).
