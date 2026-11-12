# Sklon User App

Next.js приложение для пользователей платформы Sklon.

## О проекте

Это приложение является частью монорепозитория `sklon-next` и использует общие конфигурации ESLint и Prettier из корня проекта.

## Технологии

- **Next.js 16** - React фреймворк
- **TypeScript** - типизация
- **Tailwind CSS** - стилизация
- **Radix UI** - UI компоненты
- **Storybook** - разработка компонентов
- **PWA** - Progressive Web App функциональность

## Быстрый старт

### Установка зависимостей

Установка зависимостей выполняется из корня монорепозитория:

```bash
# Из корня проекта
npm install
```

### Запуск dev сервера

```bash
# Из корня проекта
npm run dev
```

Приложение будет доступно по адресу <http://localhost:3000>

### Запуск из директории приложения

Если вы находитесь в директории `sklon-user-app`, можно запускать команды напрямую:

```bash
cd sklon-user-app
npm run dev
```

## Доступные команды

### Разработка

- `npm run dev` - запуск dev сервера
- `npm run build` - сборка production версии
- `npm run start` - запуск production версии

### Качество кода

- `npm run lint` - проверка кода линтером
- `npm run lint:fix` - автоматическое исправление ошибок линтинга
- `npm run format` - форматирование кода
- `npm run format:check` - проверка форматирования

### Storybook

- `npm run storybook` - запуск Storybook (<http://localhost:6006>)
- `npm run build-storybook` - сборка статической версии Storybook

### API

- `npm run generate:api` - генерация API клиента из OpenAPI спецификации

## Структура проекта

```text
sklon-user-app/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Главная страница
│   ├── login/             # Страница входа
│   └── register/          # Страница регистрации
├── components/             # React компоненты
│   ├── entities/          # Бизнес-сущности
│   │   ├── instructor/    # Компоненты инструктора
│   │   └── lesson/        # Компоненты занятий
│   ├── pages/             # Компоненты страниц
│   └── pwa/               # PWA компоненты
├── shared/                 # Общий код
│   ├── api/               # API клиент
│   ├── lib/                # Утилиты
│   └── ui/                 # UI компоненты
└── public/                 # Статические файлы
```

## Конфигурация

### ESLint и Prettier

Проект использует общие конфигурации из корня монорепозитория:

- **ESLint**: `../eslint.config.mjs`
- **Prettier**: `../.prettierrc.json`

### API клиент

API клиент генерируется автоматически из OpenAPI спецификации:

```bash
npm run generate:api
```

Спецификация: <https://api.test.sklon.app/openapi/v1.json>

Подробнее в [документации API клиента](../../docs/dev/API_CLIENT.md).

### PWA

Приложение поддерживает PWA функциональность:

- Установка на устройство
- Push-уведомления
- Офлайн режим

Подробнее в [документации PWA](../../docs/dev/PWA_GUIDE.md).

## Разработка компонентов

### Использование Storybook

Компоненты разрабатываются в Storybook для изоляции и тестирования:

```bash
npm run storybook
```

### Структура компонентов

Компоненты организованы по доменам:

- `entities/` - бизнес-сущности (инструктор, занятие и т.д.)
- `pages/` - компоненты страниц
- `shared/ui/` - переиспользуемые UI компоненты

## Документация проекта

- [API Client](../../docs/dev/API_CLIENT.md) - работа с API
- [PWA Guide](../../docs/dev/PWA_GUIDE.md) - настройка PWA
- [Pre-commit Hooks](../../docs/dev/PRE_COMMIT_HOOKS.md) - git hooks

## Внешние ресурсы

- [Фигма](https://www.figma.com/design/82YEMzY2kyQGiHNsQD3dGG/Untitled?node-id=0-1&p=f&t=xTtjITaRJe4jEjop-0)
- [Swagger API](https://api.test.sklon.app/swagger/index.html)
- [Доска задач](https://app.weeek.net/ws/829534/project/1/board/2)
