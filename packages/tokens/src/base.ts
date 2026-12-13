// Layer 1: base values. The raw choices: every color, size and duration the app may use, with a name
// that says what it is ("gray-950"), never what it's for. Components don't use these directly; they
// use the roles in roles.ts, which point here. See the README for why.

/**
 * Every color in the app. Grays are numbered like Tailwind's (higher is darker), and each accent has
 * a light step for the dark theme and a dark step for the light theme. 8-digit hex adds an alpha.
 */
export const palette = {
  white: '#ffffff',
  'gray-50': '#f5f5f5', // today's main text color in the dark theme
  'gray-100': '#ededed',
  'gray-150': '#e4e4e4',
  'gray-400': '#a3a3a3',
  'gray-500': '#8a8a8a',
  'gray-600': '#707070',
  'gray-700': '#5c5c5c',
  'gray-800': '#2e2e2e',
  'gray-850': '#262626',
  'gray-900': '#1f1f1f',
  'gray-925': '#181818',
  'gray-950': '#101010', // today's page background
  'gray-990': '#0a0a0a',
  'black-60': '#00000099', // the scrim behind text on images and dialogs

  'blue-300': '#6cb4ff',
  'blue-400': '#4da3ff',
  'blue-700': '#0060cc',
  'rose-400': '#ff5c7a',
  'rose-700': '#d1103a',
  'red-400': '#ff6b61',
  'red-700': '#c42b1c',
  'amber-400': '#f5b82e',
  'amber-700': '#9a6700',
  'green-400': '#3fcf6e',
  'green-700': '#13803b',
} as const;

/** The name of a color in the palette, such as `'gray-950'`. */
export type PaletteColor = keyof typeof palette;

/**
 * Font families. League Spartan is the app's font, the successor of the "Spartan" it used to load from
 * Google Fonts. The desktop app ships it as Fontsource's variable font, which names itself
 * 'League Spartan Variable' (#238); 'League Spartan' is the same font installed with that name. The rest
 * are fallbacks while it loads.
 */
export const fontFamily = {
  sans: [
    'League Spartan Variable',
    'League Spartan',
    'ui-sans-serif',
    'system-ui',
    'sans-serif',
  ],
} as const;

/** The type scale, in rem so it follows the system's text size (A11Y-6), each with its line height. */
export const fontSize = {
  xs: { size: '0.75rem', lineHeight: '1rem' }, // 12 px: poster title and year
  sm: { size: '0.875rem', lineHeight: '1.25rem' }, // 14 px: section headings, details
  base: { size: '1rem', lineHeight: '1.5rem' }, // 16 px: body text, buttons
  lg: { size: '1.25rem', lineHeight: '1.75rem' }, // 20 px
  xl: { size: '1.5rem', lineHeight: '2rem' }, // 24 px: large text for A11Y-2
  '2xl': { size: '2rem', lineHeight: '2.5rem' }, // 32 px: page titles
  '3xl': { size: '3rem', lineHeight: '1.1' }, // 48 px
  '4xl': { size: '3.75rem', lineHeight: '1.1' }, // 60 px: the Home hero title
} as const;

/** The weights the app loads. Anything else would be faked by the browser. */
export const fontWeight = {
  regular: 400,
  semibold: 600,
} as const;

/**
 * Spacing is a 4 px grid: every margin, padding and gap is a whole number of steps (`p-4` is 16 px).
 * Tailwind 4 multiplies this one value, so there's no list of sizes to keep.
 */
export const spacing = {
  step: '0.25rem',
} as const;

/** Corner radii. */
export const radius = {
  sm: '0.25rem', // 4 px: small controls
  md: '0.5rem', // 8 px: buttons, posters, fields
  lg: '1rem', // 16 px: cards, the title page poster
  xl: '1.5rem', // 24 px: dialogs, the trailer frame
  full: '9999px', // circles and pills
} as const;

/** Elevation: how far something floats above the page. Dark themes show shadows less, so keep few. */
export const shadow = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
  md: '0 4px 12px -2px rgb(0 0 0 / 0.35)',
  lg: '0 16px 40px -8px rgb(0 0 0 / 0.5)',
} as const;

/** How long a transition takes. With reduced motion on, nothing goes past `normal` (A11Y-8). */
export const duration = {
  fast: '100ms',
  normal: '200ms',
  slow: '300ms',
} as const;

/** How a transition speeds up and slows down. */
export const easing = {
  standard: 'cubic-bezier(0.2, 0, 0, 1)', // moves within the screen
  enter: 'cubic-bezier(0, 0, 0, 1)', // comes in: starts fast, settles
  exit: 'cubic-bezier(0.3, 0, 1, 1)', // leaves: starts slow, speeds off
} as const;
