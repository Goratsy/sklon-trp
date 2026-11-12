import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  client: 'fetch',
  input: 'https://api.test.sklon.app/openapi/v1.json',
  output: {
    format: 'prettier',
    path: './shared/api',
  },
  types: {
    enums: 'typescript',
  },
});

