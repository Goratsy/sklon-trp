# SKLON

Frontend цифровой платформы SKLON для поиска и бронирования занятий с инструкторами зимних видов спорта. Проект реализован как монорепозиторий с пользовательским приложением на Next.js.

## Возможности

- поиск инструктора по параметрам занятия;
- просмотр профиля, расписания и тарифов инструктора;
- оформление и управление бронированиями;
- личные кабинеты клиентов, инструкторов и администраторов;
- PWA-функции: установка приложения и push-уведомления.

## Технологии

- Next.js и React;
- TypeScript;
- Tailwind CSS и Radix UI;
- Storybook;
- ESLint, Prettier и Lefthook.

## Быстрый старт

### Требования

- Node.js 20.9 или новее;
- npm.

### Установка и запуск

Выполните команды из корня репозитория:

```bash
git clone https://github.com/Goratsy/sklon-trp.git
cd sklon-trp
npm ci
npm run dev
```

После запуска приложение будет доступно по адресу <http://localhost:3000>.

Для запуска в production-режиме выполните:

```bash
npm run build
npm run start
```

## Команды

| Команда                   | Назначение                                    |
| ------------------------- | --------------------------------------------- |
| `npm run dev`             | Запуск приложения в режиме разработки         |
| `npm run build`           | Production-сборка                             |
| `npm run start`           | Запуск production-сборки                      |
| `npm run lint`            | Проверка ESLint                               |
| `npm run lint:fix`        | Автоматическое исправление ESLint             |
| `npm run format`          | Форматирование через Prettier                 |
| `npm run format:check`    | Проверка форматирования                       |
| `npm run storybook`       | Запуск Storybook на порту 6006                |
| `npm run build-storybook` | Сборка Storybook                              |
| `npm run generate:api`    | Генерация API-клиента из OpenAPI-спецификации |
| `npm run install:hooks`   | Установка git-хуков Lefthook                  |

## Структура репозитория

```text
.
├── sklon-user-app/  # Основное Next.js-приложение
├── docs/            # Техническая и проектная документация
│   ├── analytics/   # Сценарии бронирования и работы инструктора
│   └── dev/         # Архитектура, API, PWA, Docker и соглашения
├── package.json     # Скрипты и настройки монорепозитория
├── eslint.config.js # Конфигурация ESLint
└── lefthook.yml     # Git-хуки
```

## Артефакты проекта

- [Документация проекта](https://docs.google.com/document/d/1us9ImCpJgXuKaU5Cw3tLJiGshdEVPzSMb4D7Nx-HwyE/edit?tab=t.dnlmt44m787q) — концепция, требования, роли, жизненный цикл, архитектурные и тестовые материалы.
- [Доска задач в Taiga](https://tree.taiga.io/project/goratsy-sklon/kanban) — актуальный Kanban проекта, статусы и приоритеты задач.
- [Локальная техническая документация](./docs/dev/) — архитектура, работа с API-клиентом, PWA, Docker и git-хуки.
- [Сценарии и аналитические материалы](./docs/analytics/) — пользовательские сценарии бронирования и работы инструктора.

## Разработка

Приложение находится в `sklon-user-app/`. Команды можно запускать и из этой директории, например:

```bash
cd sklon-user-app
npm run storybook
```

Перед созданием коммита рекомендуется выполнить `npm run lint` и `npm run format:check`. Для установки проверок перед коммитом используйте `npm run install:hooks`.

## Дополнительно

- [Swagger API](https://api.test.sklon.app/swagger/index.html)
- [Figma-макеты]([https://www.figma.com/design/82YEMzY2kyQGiHNsQD3dGG/Untitled?node-id=0-1&p=f&t=xTtjITaRJe4jEjop-0](https://www.figma.com/design/tks2ScY3JX4IPxX3FctA5E/%D0%A2%D0%A0%D0%9F-%E2%80%94-%D0%9F%D1%80%D0%BE%D0%B5%D0%BA%D1%82?m=auto&t=b8jbT8SE7rcynevV-6))

## Для агентов

Инструкции и база знаний находятся в [`.agents/`](./.agents/README.md); порядок работы описан в [AGENTS.md](./AGENTS.md).
