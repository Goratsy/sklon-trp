import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig(async () => {
  const response = await fetch('https://api.test.sklon.app/openapi/v1.json');
  const text = await response.text();
  const fixed = text.replaceAll(
    '#/components/schemas/#/properties/items/items/properties/applied/items',
    '#/components/schemas/DayTemplateApplyResultApiModel',
  );

  return {
    client: 'fetch',
    input: JSON.parse(fixed),
    output: {
      format: 'prettier',
      path: './shared/api/generated',
    },
    types: {
      enums: 'typescript',
    },
  };
});
