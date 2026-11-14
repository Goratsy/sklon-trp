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

### ProtectedRoute

Компонент для защиты роутов:

- `requiredRole` - требуемая роль (Role | Role[] | функция)
- `redirectTo` - куда перенаправить при отсутствии доступа (по умолчанию `/login`)
- `fallback` - что показать вместо контента при отсутствии доступа

## Роли

- `WeakClient` - временный клиент (регистрация через SMS)
- `Client` - полный клиент
- `Instructor` - инструктор
- `Admin` - администратор стойки
- `Owner` - владелец/супер-админ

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
