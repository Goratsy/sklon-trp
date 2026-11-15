import type { StorybookConfig } from '@storybook/nextjs';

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
    '../shared/shadcn/**/*.stories.@(js|jsx|mjs|ts|tsx)',
    '../shared/auth/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
};

export default config;
