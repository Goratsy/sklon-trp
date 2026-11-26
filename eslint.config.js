import stylistic from '@stylistic/eslint-plugin';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import fsdPlugin from 'eslint-plugin-fsd-lint';
import perfectionist from 'eslint-plugin-perfectionist';
// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook';
import unicorn from 'eslint-plugin-unicorn';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier'; // ← Добавить

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Workspace-specific ignores
    '**/node_modules/**',
    '**/dist/**',
    '**/.next/**',
    '**/out/**',
    '**/build/**',
    '**/storybook-static/**',
    // Generated files
    '**/*.gen.ts',
    '**/*.gen.js',
  ]),
  ...storybook.configs['flat/recommended'],
  tseslint.configs.recommended,
  fsdPlugin.configs.recommended,
  stylistic.configs.recommended,
  {
    plugins: {
      perfectionist,
      unicorn,
    },
    rules: {
      // Отключаем правило для Pages Router, так как используется App Router
      '@next/next/no-html-link-for-pages': 'off',
      // Unicorn rules - улучшение качества кода
      ...unicorn.configs.recommended.rules,
      'perfectionist/sort-exports': [
        'error',
        {
          order: 'asc',
          type: 'natural',
        },
      ],
      // Perfectionist rules - сортировка импортов и других элементов
      'perfectionist/sort-imports': [
        'error',
        {
          order: 'asc',
          type: 'natural',
        },
      ],
      'perfectionist/sort-jsx-props': [
        'error',
        {
          order: 'asc',
          type: 'natural',
        },
      ],
      'perfectionist/sort-named-imports': [
        'error',
        {
          order: 'asc',
          type: 'natural',
        },
      ],
      'perfectionist/sort-objects': [
        'error',
        {
          order: 'asc',
          type: 'natural',
        },
      ],
      'unicorn/filename-case': 'error',
      'unicorn/no-negated-condition': 'off', // иногда отрицательные условия более читаемы
      'unicorn/no-null': 'off', // null валиден в React для условного рендеринга
      'unicorn/no-useless-undefined': 'off', // иногда явный undefined нужен для ясности
      // Отключаем некоторые правила unicorn, которые могут конфликтовать с Next.js/React
      'unicorn/prevent-abbreviations': 'off',
    },
  },
  eslintConfigPrettier,
]);
