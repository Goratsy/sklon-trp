// Реэкспорт обертки API клиента для обратной совместимости
// Этот файл существует для поддержания совместимости с импортами из '@/shared/api/client'
export {
  api,
  clearAccessToken,
  createApiClient,
  getApiClient,
  initApiClient,
  setAccessToken,
} from './api-client';
export type { Client, Options, TDataShape } from './api-client';
// Реэкспорт createClient и createConfig для client.gen.ts
export { createClient } from './client/index';

export type { ClientOptions, Config } from './client/index';
export { createConfig } from './client/utils.gen';
// Реэкспорт всех типов из types.gen
export type * from './types.gen';

