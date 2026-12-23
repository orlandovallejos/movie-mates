import addonThemes, { withThemeByDataAttribute } from '@storybook/addon-themes';
import { definePreview, type ReactRenderer } from '@storybook/react-vite';
import { imageHelper } from '@movie-mates/core';
// Styles: the same Tailwind, tokens and font as the app (App.tsx)
import './storybook.css';
import '@fontsource-variable/league-spartan/index.css';

// In the app, TMDB says where its images are (App.tsx). Here they come from .storybook/public, so a story looks
// the same offline and every time. A poster's `url` is the name of a file in public/images/w780.
imageHelper.setBaseURL({ url: 'images/' });

/*
 * What every story gets: the tokens' theme and the three sizes we design for. Story files import it as
 * `#storybook/preview` (an alias in package.json) and build their stories from it.
 */
const preview = definePreview({
  addons: [addonThemes()],
  decorators: [
    // The toolbar's theme switch. It sets <html data-theme="…">, which is how the tokens pick a theme.
    withThemeByDataAttribute<ReactRenderer>({
      themes: { dark: 'dark', light: 'light' },
      defaultTheme: 'dark',
      attributeName: 'data-theme',
    }),
  ],
  parameters: {
    viewport: {
      // Preview sizes, not separate apps: they only resize the frame around a story. Web is here because desktop
      // and web will share these components. Storybook moves with them to packages/ui in M5 (ADR 4). "Phone" is
      // the same DOM component in a narrow frame, not the mobile app, which gets its own React Native components.
      //
      // Desktop and phone are the wireframes' frame sizes (docs/design/wireframes/README.md). Web is a
      // laptop's width, where the grid fits more columns.
      options: {
        desktop: {
          name: 'Desktop',
          styles: { width: '1280px', height: '800px' },
          type: 'desktop',
        },
        web: {
          name: 'Web (laptop)',
          styles: { width: '1440px', height: '900px' },
          type: 'desktop',
        },
        phone: {
          name: 'Phone',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
  },
});

export default preview;
