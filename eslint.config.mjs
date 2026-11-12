import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import perfectionist from "eslint-plugin-perfectionist";
// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";
import unicorn from "eslint-plugin-unicorn";
import { defineConfig, globalIgnores } from "eslint/config";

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
		extends: ["js/recommended"],
		files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx"],
		plugins: {
			js,
		},
		rules: {
			"no-unused-vars": "warn",
		},
	},
  {
    plugins: {
      perfectionist,
      unicorn,
    },
    rules: {
      // Unicorn rules - улучшение качества кода
      ...unicorn.configs.recommended.rules,
      "perfectionist/sort-exports": [
        "error",
        {
          order: "asc",
          type: "natural",
        },
      ],
      // Perfectionist rules - сортировка импортов и других элементов
      "perfectionist/sort-imports": [
        "error",
        {
          order: "asc",
          type: "natural",
        },
      ],
      "perfectionist/sort-jsx-props": [
        "error",
        {
          order: "asc",
          type: "natural",
        },
      ],
      "perfectionist/sort-named-imports": [
        "error",
        {
          order: "asc",
          type: "natural",
        },
      ],
      "perfectionist/sort-objects": [
        "error",
        {
          order: "asc",
          type: "natural",
        },
      ],
      "unicorn/filename-case": "off",
      "unicorn/no-negated-condition": "off", // иногда отрицательные условия более читаемы
      "unicorn/no-null": "off", // null валиден в React для условного рендеринга
      "unicorn/no-useless-undefined": "off", // иногда явный undefined нужен для ясности
      // Отключаем некоторые правила unicorn, которые могут конфликтовать с Next.js/React
      "unicorn/prevent-abbreviations": "off",
    },
  },
]);

export default eslintConfig;

