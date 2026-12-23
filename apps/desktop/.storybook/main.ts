import { defineMain } from '@storybook/react-vite/node';

/*
 * How Storybook finds and builds the stories (#131). It builds with Vite, not with the app's webpack: Vite
 * reads postcss.config.mjs on its own, so Tailwind and the tokens work without repeating the app's loaders.
 * How the stories look (theme, sizes) is in preview.ts.
 */
export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/renderer/**/*.stories.tsx'],
  addons: ['@storybook/addon-themes'],
  // Files served as they are, such as the poster in the PosterItem stories.
  staticDirs: ['./public'],
  features: {
    // The light/dark switch already changes the page's color, and Storybook's own background picker
    // would only offer colors that aren't tokens.
    backgrounds: false,
    // Storybook's "Get started" checklist, over the list of stories.
    sidebarOnboardingChecklist: false,
  },
  // Storybook reports usage data to its makers unless told not to.
  core: { disableTelemetry: true },
});
