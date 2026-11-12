# API Client

Типизированный fetch-клиент для работы с API, сгенерированный из OpenAPI спецификации.

## Генерация

Для обновления клиента после изменений в API:

```bash
npm run generate:api
```

## Использование

### Базовое использование

```typescript
import { api } from '@/shared/api/client';

// Вход в систему
const { data, error, response } = await api.auth.login({
  params: {
    query: {
      PhoneNumber: '+79991234567',
      Password: 'password123'
    }
  }
});

if (error) {
  console.error('Ошибка входа:', error);
} else {
  console.log('Токен доступа:', data?.accessToken);
  // Устанавливаем токен для последующих запросов
  setAccessToken(data.accessToken);
}
```

### Получение текущего пользователя

```typescript
import { api, setAccessToken } from '@/shared/api/client';

// Устанавливаем токен перед запросом
setAccessToken('your-access-token');

const { data: user, error } = await api.users.getCurrent();

if (error) {
  console.error('Ошибка получения пользователя:', error);
} else {
  console.log('Пользователь:', user);
}
```

### Поиск инструкторов

```typescript
import { api } from '@/shared/api/client';

const { data, error } = await api.instructors.search({
  params: {
    query: {
      query: 'Иван Иванов'
    }
  }
});

if (data) {
  console.log('Найденные инструкторы:', data.items);
}
```

### Работа с ошибками

```typescript
import { api } from '@/shared/api/client';

const { data, error, response } = await api.auth.login({
  params: {
    query: {
      PhoneNumber: '+79991234567',
      Password: 'wrong-password'
    }
  }
});

if (error) {
  // error типизирован в зависимости от статуса ответа
  if (response?.status === 404) {
    console.error('Пользователь не найден');
  }
}
```

### Инициализация клиента с токеном

```typescript
import { initApiClient, api } from '@/shared/api/client';

// Инициализация при старте приложения
initApiClient({
  accessToken: 'your-access-token',
  baseUrl: 'https://api.test.sklon.app' // опционально
});

// Теперь все запросы будут использовать этот токен
const { data } = await api.users.getCurrent();
```

### Управление токенами

```typescript
import { setAccessToken, clearAccessToken, api } from '@/shared/api/client';

// Установка токена
setAccessToken('new-access-token');

// Удаление токена (выход из системы)
clearAccessToken();

// Создание отдельного клиента с токеном
import { createApiClient } from '@/shared/api/client';
const customClient = createApiClient({
  accessToken: 'custom-token',
  baseUrl: 'https://custom-api.com'
});
```

## Типы

Все типы экспортируются из `@/shared/api/client`:

```typescript
import type { 
  UserResponse, 
  AccessTokenResponse, 
  InstructorMainInfoResponse 
} from '@/shared/api/client';
```

## Переменные окружения

По умолчанию используется `https://api.test.sklon.app`. Для изменения базового URL можно установить переменную окружения:

```env
NEXT_PUBLIC_API_URL=https://api.production.sklon.app
```

