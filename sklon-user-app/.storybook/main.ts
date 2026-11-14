import type { StorybookConfig } from '@storybook/nextjs';

// import { Configuration, RuleSetRule } from 'webpack';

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

  // .storybook/main.js
  webpackFinal: async (config) => {
    // Типизируем rules как массив RuleSetRule
    const rules = config.module?.rules || [];

    // Находим существующее правило для обработки SVG
    const imageRule = rules.find((rule) => {
      if (rule && typeof rule === 'object' && rule.test) {
        // Проверяем, что правило обрабатывает SVG
        if (rule.test instanceof RegExp) {
          return rule.test.test('.svg');
        }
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

    // Добавляем правило для SVG через @svgr/webpack с удалением fill/stroke
    config.module?.rules?.push({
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
                      cleanupIDs: false,
                      removeTitle: false,
                      removeViewBox: false,
                    },
                  },
                },
                // Удаляем fill и stroke атрибуты
                {
                  name: 'removeAttrs',
                  params: {
                    attrs: '(fill|stroke)',
                  },
                },
              ],
            },
          },
        },
      ],
    });

    return config;
  },
};

export default config;
