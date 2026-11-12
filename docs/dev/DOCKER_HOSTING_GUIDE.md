# Быстрый деплой `sklon-user-app` в Docker

1. **Подготовьте переменные окружения.** Создайте `.env.production` в корне проекта и добавьте нужные переменные (например `NEXT_PUBLIC_API_URL`, `NEXT_TELEMETRY_DISABLED=1`).

2. **Соберите образ.**

   ```sh
   docker build -t sklon-user-app:latest .
   ```

3. **Запустите контейнер (один из вариантов ниже)**

   - Docker:

     ```sh
     docker run --rm -p 3000:3000 --env-file .env.production sklon-user-app:latest
     ```

   - Docker Compose:

     ```sh
     docker compose up -d
     ```

4. **Проверьте доступность.**

   ```sh
   curl http://localhost:3000
   ```
