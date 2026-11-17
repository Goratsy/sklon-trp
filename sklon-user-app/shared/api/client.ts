// Re-export API client wrapper for backward compatibility
// This file exists to maintain compatibility with imports from '@/shared/api/client'
export {
  api,
  clearAccessToken,
  createApiClient,
  getApiClient,
  initApiClient,
  setAccessToken,
} from './api-client';
export type { Client, Options, TDataShape } from './api-client';
// Re-export all types from types.gen
export type * from './types.gen';

// Re-export createClient and createConfig for client.gen.ts
export { createClient } from './client/index';
export { createConfig } from './client/utils.gen';
export type { ClientOptions, Config } from './client/index';

