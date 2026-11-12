import type { StorybookConfig } from "@storybook/nextjs";

const config: StorybookConfig = {
  addons: [],
  framework: {
    name: "@storybook/nextjs",
    options: {},
  },
  staticDirs: ["../public"],
  stories: ["../components/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
};
export default config;
