import type { StorybookConfig } from "@storybook/nextjs";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-essentials",
    "@storybook/addon-interactions",
    {
      name: "@storybook/addon-styling",
      options: {
        // Check out https://github.com/storybookjs/addon-styling/blob/main/docs/api.md
        // For more details on this addon's options.
        postCss: true,
      },
    },
  ],
  framework: {
    name: "@storybook/nextjs",
    options: {},
  },
  webpackFinal: (config) => {
    // Storybook 7 only detects React 18 for createRoot. React 19 needs it too.
    config.resolve = {
      ...config.resolve,
      alias: {
        ...config.resolve?.alias,
        "@storybook/react-dom-shim$": "@storybook/react-dom-shim/dist/react-18",
      },
    };
    return config;
  },
  docs: {
    autodocs: "tag",
  },
};

export default config;
