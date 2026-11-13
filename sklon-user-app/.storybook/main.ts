import type { StorybookConfig } from '@storybook/nextjs';

import { Configuration, RuleSetRule } from 'webpack';

const config: StorybookConfig = {
  addons: [],
  framework: {
    name: '@storybook/nextjs',
    options: {},
  },
  staticDirs: ['../public'],
  stories: [
    '../entities/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    '../shared/ui/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],

  webpackFinal: async (config: Configuration) => {
    // Типизируем rules как массив RuleSetRule
    const rules = config.module?.rules as RuleSetRule[] | undefined;

    if (rules) {
      // Находим существующее правило для обработки файлов
      const imageRule = rules.find((rule) => {
        // Проверяем, что rule не строка и имеет test свойство
        if (rule && typeof rule === 'object' && 'test' in rule) {
          // Проверяем, что test является RegExp
          if (rule.test instanceof RegExp) {
            return rule.test.test('.svg');
          }
          // Или test может быть массивом RegExp
          if (Array.isArray(rule.test)) {
            return rule.test.some((t) => t instanceof RegExp && t.test('.svg'));
          }
        }
        return false;
      });

      if (imageRule && typeof imageRule === 'object') {
        // Исключаем SVG из стандартной обработки изображений
        imageRule.exclude = /\.svg$/;
      }
    }

    // Добавляем правило для SVG через @svgr/webpack
    config.module?.rules?.push({
      issuer: /\.(js|jsx|ts|tsx)$/,
      test: /\.svg$/,
      use: [
        {
          loader: '@svgr/webpack',
          options: {
            svgo: true,
            svgoConfig: {
              plugins: [
                {
                  name: 'preset-default',
                  params: {
                    overrides: {
                      removeViewBox: false,
                    },
                  },
                },
              ],
            },
            typescript: true,
          },
        },
      ],
    });

    return config;
  },
};

export default config;
