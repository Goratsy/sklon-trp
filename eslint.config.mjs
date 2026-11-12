// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";
import unicorn from "eslint-plugin-unicorn";
import perfectionist from "eslint-plugin-perfectionist";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Workspace-specific ignores
    "**/node_modules/**",
    "**/dist/**",
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "**/storybook-static/**",
    // Generated files
    "**/*.gen.ts",
    "**/*.gen.js",
  ]),
  ...storybook.configs["flat/recommended"],
  {
    plugins: {
      unicorn,
      perfectionist,
    },
    rules: {
      // Unicorn rules - улучшение качества кода
      ...unicorn.configs.recommended.rules,
      // Отключаем некоторые правила unicorn, которые могут конфликтовать с Next.js/React
      "unicorn/prevent-abbreviations": "off",
      "unicorn/filename-case": "off",
      "unicorn/no-null": "off", // null валиден в React для условного рендеринга
      "unicorn/no-useless-undefined": "off", // иногда явный undefined нужен для ясности
      "unicorn/no-negated-condition": "off", // иногда отрицательные условия более читаемы
      // Perfectionist rules - сортировка импортов и других элементов
      "perfectionist/sort-imports": [
        "error",
        {
          type: "natural",
          order: "asc",
        },
      ],
      "perfectionist/sort-named-imports": [
        "error",
        {
          type: "natural",
          order: "asc",
        },
      ],
      "perfectionist/sort-exports": [
        "error",
        {
          type: "natural",
          order: "asc",
        },
      ],
      "perfectionist/sort-objects": [
        "error",
        {
          type: "natural",
          order: "asc",
        },
      ],
      "perfectionist/sort-jsx-props": [
        "error",
        {
          type: "natural",
          order: "asc",
        },
      ],
    },
  },
]);

export default eslintConfig;

