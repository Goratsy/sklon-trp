# Система авторизации и ролевого доступа

Система авторизации для SKLON с поддержкой ролевого доступа и PWA.

## Возможности

- ✅ Авторизация через телефон + пароль
- ✅ Регистрация клиента
- ✅ Временная регистрация (телефон + SMS)
- ✅ Ролевой доступ (WeakClient, Client, Instructor, Admin, Owner)
- ✅ Хранение токенов в localStorage (для PWA)
- ✅ Автоматическое обновление токенов
- ✅ Защита роутов по ролям
- ✅ Нормализация номеров телефонов (автоматическое преобразование 8 → +7)

## Использование

### 1. Базовая авторизация

```tsx
import { useAuth } from '@/shared/auth';

function MyComponent() {
  const { login, logout, isAuthenticated, user } = useAuth();

  const handleLogin = async () => {
    try {
      await login({
        method: 'phone-password',
        phoneNumber: '79991234567', // Можно указать с 8, 7 или +7 - будет автоматически нормализовано
        password: 'password123',
      });
    } catch (error) {
      console.error('Ошибка входа:', error);
    }
  };

  if (!isAuthenticated) {
    return <button onClick={handleLogin}>Войти</button>;
  }

  return <div>Привет, {user?.firstName}!</div>;
}
```

### 2. Проверка ролей

```tsx
import { useRole, useAuth } from '@/shared/auth';
import type { Role } from '@/shared/api/types.gen';

function InstructorPanel() {
  const isInstructor = useRole('Instructor');
  const { hasRole } = useAuth();

  // Проверка одной роли
  if (!isInstructor) {
    return <div>Доступ запрещен</div>;
  }

  // Проверка нескольких ролей
  const canManage = hasRole(['Admin', 'Owner']);

  return <div>Панель инструктора</div>;
}
```

### 3. Защита роутов

```tsx
import { ProtectedRoute } from '@/shared/auth';
import type { Role } from '@/shared/api/types.gen';

export default function InstructorPage() {
  return (
    <ProtectedRoute requiredRole="Instructor">
      <div>Контент только для инструкторов</div>
    </ProtectedRoute>
  );
}
```

### 4. Защита нескольких ролей

```tsx
<ProtectedRoute requiredRole={['Admin', 'Owner']}>
  <div>Контент для администраторов</div>
</ProtectedRoute>
```

### 5. Кастомная проверка роли

```tsx
<ProtectedRoute requiredRole={(role) => role === 'Instructor' || role === 'Admin'}>
  <div>Контент для инструкторов и админов</div>
</ProtectedRoute>
```

### 6. Проверка разрешений

```tsx
import { usePermission, PERMISSIONS } from '@/shared/auth';

function InstructorSchedulePage({ instructorId }: { instructorId: number }) {
  // Проверяем разрешение на редактирование расписания
  const canEditSchedule = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE, { instructorId });
  const canAssignStudents = usePermission(PERMISSIONS.ASSIGN_STUDENTS);
  const canBookLessons = usePermission(PERMISSIONS.BOOK_LESSONS);

  if (!canEditSchedule) {
    return <div>Обратитесь к администратору для редактирования расписания</div>;
  }

  return (
    <div>
      <div>Редактирование расписания</div>
      {canAssignStudents && <button>Назначить ученика</button>}
    </div>
  );
}
```

### 7. Защита роутов с разрешениями

```tsx
import { ProtectedRoute, usePermission, PERMISSIONS } from '@/shared/auth';

function ScheduleEditPage() {
  const canEdit = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE);

  return (
    <ProtectedRoute requiredRole="Instructor">
      {canEdit ? (
        <div>Редактирование расписания</div>
      ) : (
        <div>Только открытые инструкторы могут редактировать расписание</div>
      )}
    </ProtectedRoute>
  );
}
```

## Практические примеры работы с разрешениями

### Пример 1: Условное отображение кнопок

```tsx
import { usePermission, PERMISSIONS } from '@/shared/auth';

function ScheduleActions({ instructorId }: { instructorId: number }) {
  const canEdit = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE, { instructorId });
  const canAssign = usePermission(PERMISSIONS.ASSIGN_STUDENTS);

  return (
    <div className="flex gap-2">
      {canEdit && <button>Редактировать расписание</button>}
      {canAssign && <button>Назначить ученика</button>}
    </div>
  );
}
```

### Пример 2: Защита действий в обработчиках

```tsx
import { usePermission, PERMISSIONS } from '@/shared/auth';

function EditScheduleButton({ instructorId }: { instructorId: number }) {
  const canEdit = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE, { instructorId });

  const handleClick = () => {
    if (!canEdit) {
      alert('У вас нет прав на редактирование расписания');
      return;
    }
    // Открываем редактор расписания
    router.push('/schedule/edit');
  };

  return (
    <button onClick={handleClick} disabled={!canEdit}>
      Редактировать расписание
    </button>
  );
}
```

### Пример 3: Панель администратора с разными секциями

```tsx
import { usePermission, PERMISSIONS } from '@/shared/auth';

function AdminPanel() {
  const canManageInstructors = usePermission(PERMISSIONS.MANAGE_INSTRUCTORS);
  const canManageUsers = usePermission(PERMISSIONS.MANAGE_USERS);
  const canEditAnySchedule = usePermission(PERMISSIONS.EDIT_ANY_SCHEDULE);

  return (
    <div>
      <h1>Панель администратора</h1>

      {canManageInstructors && (
        <section>
          <h2>Управление инструкторами</h2>
          <button>Добавить инструктора</button>
          <button>Редактировать инструктора</button>
        </section>
      )}

      {canManageUsers && (
        <section>
          <h2>Управление пользователями</h2>
          <button>Просмотр пользователей</button>
        </section>
      )}

      {canEditAnySchedule && (
        <section>
          <h2>Редактирование расписаний</h2>
          <p>Вы можете редактировать расписание любого инструктора</p>
        </section>
      )}
    </div>
  );
}
```

### Пример 4: Комбинирование проверок

```tsx
import { usePermission, PERMISSIONS, useIsOpenInstructor } from '@/shared/auth';

function InstructorDashboard() {
  const canEditSchedule = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE);
  const canAssignStudents = usePermission(PERMISSIONS.ASSIGN_STUDENTS);
  const isOpenInstructor = useIsOpenInstructor();

  return (
    <div>
      <h1>Панель инструктора</h1>

      {isOpenInstructor && canEditSchedule && (
        <div>
          <h2>Управление расписанием</h2>
          <p>Вы можете редактировать свое расписание</p>
          <button>Открыть редактор расписания</button>
        </div>
      )}

      {canAssignStudents && (
        <div>
          <h2>Мои ученики</h2>
          <button>Назначить нового ученика</button>
        </div>
      )}
    </div>
  );
}
```

### Пример 5: Проверка разрешений для разных инструкторов

```tsx
import { usePermission, PERMISSIONS, useUser } from '@/shared/auth';

function InstructorScheduleEditor({ instructorId }: { instructorId: number }) {
  const user = useUser();
  const canEditOwn = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE, { instructorId });
  const canEditAny = usePermission(PERMISSIONS.EDIT_ANY_SCHEDULE);

  // Может редактировать если это свое расписание ИЛИ есть разрешение редактировать любое
  const canEdit = canEditOwn || canEditAny;

  if (!canEdit) {
    return <div>Нет доступа к редактированию этого расписания</div>;
  }

  return (
    <div>
      <h1>Редактирование расписания</h1>
      {canEditAny && user?.id !== instructorId && (
        <p className="text-warning">Вы редактируете расписание другого инструктора</p>
      )}
      {/* Форма редактирования */}
    </div>
  );
}
```

## API

### useAuth()

Возвращает объект с методами и состоянием авторизации:

- `login(credentials)` - вход в систему (поддерживает только `phone-password` и `phone-sms`)
- `logout()` - выход из системы
- `register(data)` - регистрация клиента
- `registerTemporary(phoneNumber)` - временная регистрация
- `refreshSession()` - обновление токенов
- `hasRole(role)` - проверка роли
- `isAuthenticated` - статус авторизации
- `isLoading` - загрузка
- `user` - данные пользователя
- `tokens` - токены авторизации

### useRole(role)

Проверяет наличие роли у пользователя.

### useIsAuthenticated()

Возвращает `true` если пользователь авторизован.

### useUser()

Возвращает данные текущего пользователя.

### usePermission(permission, context?)

**Основной способ проверки прав доступа** - используйте этот хук вместо множества отдельных проверок.

```tsx
const canEdit = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE, { instructorId: 123 });
const canBook = usePermission(PERMISSIONS.BOOK_LESSONS);
```

**Доступные разрешения:**

- `PERMISSIONS.BOOK_LESSONS` - бронирование занятий (все авторизованные пользователи)
- `PERMISSIONS.EDIT_OWN_SCHEDULE` - редактирование своего расписания (только открытые инструкторы)
- `PERMISSIONS.EDIT_ANY_SCHEDULE` - редактирование любого расписания (администраторы и владельцы, включая расписание закрытых инструкторов)
- `PERMISSIONS.ASSIGN_STUDENTS` - назначение своих учеников (все инструкторы и владельцы)
- `PERMISSIONS.MANAGE_INSTRUCTORS` - управление инструкторами (администраторы и владельцы)
- `PERMISSIONS.MANAGE_USERS` - управление пользователями (администраторы и владельцы)
- `PERMISSIONS.MANAGE_ALL` - полное управление системой (только владельцы)

### Дополнительные хуки (для специфичных проверок)

- `useIsInstructor()` - проверяет, является ли пользователь инструктором
- `useIsOpenInstructor()` - проверяет, является ли пользователь открытым инструктором
- `useIsClosedInstructor()` - проверяет, является ли пользователь закрытым инструктором

### ProtectedRoute

Компонент для защиты роутов:

- `requiredRole` - требуемая роль (Role | Role[] | функция)
- `redirectTo` - куда перенаправить при отсутствии доступа (по умолчанию `/login`)
- `fallback` - что показать вместо контента при отсутствии доступа

## Роли и разрешения

### Роли

- `WeakClient` - временный клиент (регистрация через SMS)
- `Client` - полный клиент
- `Instructor` - инструктор
  - **Открытый инструктор** (`instructorType: 'Open'` или не указано) - может редактировать свое расписание
  - **Закрытый инструктор** (`instructorType: 'Closed'`) - не может редактировать расписание самостоятельно
- `Admin` - администратор стойки
- `Owner` - владелец/супер-админ

### Разрешения по ролям

| Разрешение           | WeakClient | Client | Instructor (Open) | Instructor (Closed) | Admin | Owner |
| -------------------- | ---------- | ------ | ----------------- | ------------------- | ----- | ----- |
| `BOOK_LESSONS`       | ✅         | ✅     | ✅                | ✅                  | ✅    | ✅    |
| `EDIT_OWN_SCHEDULE`  | ❌         | ❌     | ✅                | ❌                  | ❌    | ❌    |
| `EDIT_ANY_SCHEDULE`  | ❌         | ❌     | ❌                | ❌                  | ✅    | ✅    |
| `ASSIGN_STUDENTS`    | ❌         | ❌     | ✅                | ✅                  | ❌    | ✅    |
| `MANAGE_INSTRUCTORS` | ❌         | ❌     | ❌                | ❌                  | ✅    | ✅    |
| `MANAGE_USERS`       | ❌         | ❌     | ❌                | ❌                  | ✅    | ✅    |
| `MANAGE_ALL`         | ❌         | ❌     | ❌                | ❌                  | ❌    | ✅    |

### Почему система разрешений лучше?

✅ **Один хук вместо множества** - `usePermission()` вместо 10+ хуков  
✅ **Централизованная конфигурация** - все разрешения в одном месте  
✅ **Легко расширять** - добавить новое разрешение = добавить одну строку  
✅ **Понятная логика** - проверяем "что можно делать", а не "кто ты"  
✅ **Меньше кода** - не нужно создавать отдельный хук для каждой проверки

## Нормализация номеров телефонов

Все номера телефонов автоматически нормализуются перед отправкой в API:

- `8XXXXXXXXXX` → `+7XXXXXXXXXX` (8 заменяется на +7)
- `7XXXXXXXXXX` → `+7XXXXXXXXXX` (добавляется +)
- `+7XXXXXXXXXX` → `+7XXXXXXXXXX` (остается без изменений)

Используйте функцию `normalizePhoneNumber` из `@/shared/auth` для ручной нормализации.

## Хранение данных

Токены и данные пользователя хранятся в `localStorage` для поддержки PWA и работы в офлайн режиме.

Ключи:

- `sklon_access_token` - токен доступа
- `sklon_refresh_token` - refresh токен
- `sklon_user` - данные пользователя
- `sklon_token_expires_at` - время истечения токена

## AppStorage — глобальное хранилище справочников и общей информации

`AppStorage` — это **глобальный контекст приложения**, предназначенный для хранения **общей, редко меняющейся информации**, необходимой во многих частях приложения.

### Зачем нужен AppStorage

- 📦 Централизованное хранение справочников (resorts, sports и др.)
- 🚀 Загрузка данных **один раз** после авторизации пользователя
- ♻️ Переиспользование данных без повторных API-запросов
- 🧠 Чёткое разделение:
  - `auth` — кто пользователь и что ему можно
  - `appStorage` — общие данные приложения

AppStorage **не является state-менеджером для бизнес-логики** и **не предназначен для реактивных обновлений**.

---

## Что хранится в AppStorage

На текущий момент:

- 🏔 **Resorts** — зоны отдыха (`/api/resorts`)
- 🎿 **Sports** — виды спорта (`/api/sports`)

В дальнейшем здесь могут появиться:

- справочники тарифов
- конфигурация приложения
- feature-flags
- региональные настройки

---

## Архитектура

```txt
@/shared/store/appStorage
├── appStorage.context.ts      # React Context
├── appStorage.provider.tsx    # Provider + инициализация данных
├── appStorage.internal.ts     # Внутреннее состояние + localStorage
├── appStorage.types.ts        # Типы AppStorage
├── useAppStorage.ts           # Публичный хук
├── hooks/
│   ├── useResorts.ts          # Запрос resorts
│   └── useSports.ts           # Запрос sports
└── index.ts
```

---

## Как работает AppStorage

1. Приложение монтируется
2. `AppStorageProvider` проверяет, **авторизован ли пользователь**
3. Если пользователь авторизован:
   - выполняются запросы `/api/resorts` и `/api/sports`

4. Данные **один раз** сохраняются:
   - в React Context
   - в `localStorage`

5. Все компоненты получают доступ через `useAppStorage`

> ⚠️ AppStorage **не обновляет данные реактивно** при каждом изменении — это осознанное архитектурное решение для предотвращения циклов и лишних запросов.

---

## Использование

### 1. Подключение провайдера

`AppStorageProvider` должен быть подключён **один раз**, рядом с `AuthProvider`:

```tsx
<AuthProvider>
  <AppStorageProvider>
    <App />
  </AppStorageProvider>
</AuthProvider>
```

---

### 2. Получение данных из AppStorage

```tsx
import { useAppStorage } from '@/shared/store/appStorage';

function SearchForm() {
  const { resorts, sports } = useAppStorage();

  return (
    <>
      <select>
        {resorts?.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>

      <select>
        {sports?.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </>
  );
}
```

---

## Связь с авторизацией

AppStorage **зависит от авторизации**.

Запросы выполняются **только если пользователь авторизован**, с использованием хука:

```ts
useIsAuthenticated();
```

Если пользователь разлогинивается:

- AppStorage может быть очищен
- данные в `localStorage` удаляются (опционально)

---

## LocalStorage

AppStorage использует `localStorage` для кеширования данных.

Ключ:

```txt
sklon-app-storage
```

Содержимое (пример):

```json
{
  "resorts": [...],
  "sports": [...]
}
```

Это ускоряет повторные загрузки и улучшает UX в PWA.

---

## Итог

AppStorage — это:

✅ единый источник общих данных
✅ защита от дублирующих запросов
✅ простота использования
✅ предсказуемое поведение

Auth отвечает за **кто ты**,
AppStorage — за **что знает приложение**.
