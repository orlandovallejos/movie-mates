// Layer 2: named roles. What a value is for ("muted-foreground"), not what it is. Components use
// only these, so a theme is just a different mapping from roles to base values. Role names follow
// shadcn/ui's, so the components we copy from it work without renaming (ADR 5).
import type { PaletteColor } from './base.ts';

/** Every color role. Both themes must map each one; the type check and the tests both say so. */
export const colorRoles = [
  // The page and the text on it
  'background',
  'foreground',
  // Raised areas: cards, and floating ones (menus, dialogs, toasts)
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  // Buttons: the one main action, quieter ones, and a hover or selected row
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'accent',
  'accent-foreground',
  // Quiet areas and the small gray text (title year, hints)
  'muted',
  'muted-foreground',
  // Deleting things, and error text
  'destructive',
  'destructive-foreground',
  // Lines: dividers (decorative), field and control borders (must be seen), the focus ring (A11Y-4)
  'border',
  'input',
  'ring',
  // The desktop and web sidebar, named as shadcn's Sidebar expects
  'sidebar',
  'sidebar-foreground',
  'sidebar-primary',
  'sidebar-primary-foreground',
  'sidebar-accent',
  'sidebar-accent-foreground',
  'sidebar-border',
  'sidebar-ring',
  // Movie Mates' own
  'liked', // the filled heart
  'success', // "Saved", a success toast's icon
  'rating-low', // the rating ring, under 5
  'rating-medium', // 5 to 7
  'rating-high', // 7 and up
  'overlay', // the scrim behind dialogs and behind text on images (A11Y-3)
  'overlay-foreground', // text on that scrim, light in both themes
  'poster-fallback', // the tint when a poster's colors can't be read
  // The desktop window's own buttons. They copy macOS's colors, the same in both themes, because people
  // know them from every other window (the platform's look, not ours).
  'window-close',
  'window-minimize',
  'window-maximize',
] as const;

/** The name of a color role, such as `'muted-foreground'`. */
export type ColorRole = (typeof colorRoles)[number];

/** A theme: one palette color for every role. */
export type Theme = Record<ColorRole, PaletteColor>;

/** The theme names, as the root element's `data-theme` attribute takes them. */
export type ThemeName = 'dark' | 'light';

/** Dark: the default (decision 9). Near-black, so the posters carry the color (principle 1). */
const dark = {
  background: 'gray-950',
  foreground: 'gray-50',
  card: 'gray-925',
  'card-foreground': 'gray-50',
  popover: 'gray-900',
  'popover-foreground': 'gray-50',
  primary: 'blue-400',
  'primary-foreground': 'gray-990',
  secondary: 'gray-850',
  'secondary-foreground': 'gray-50',
  accent: 'gray-850',
  'accent-foreground': 'gray-50',
  muted: 'gray-900',
  'muted-foreground': 'gray-400',
  destructive: 'red-400',
  'destructive-foreground': 'gray-990',
  border: 'gray-800',
  input: 'gray-600',
  ring: 'blue-300',
  sidebar: 'gray-990',
  'sidebar-foreground': 'gray-50',
  'sidebar-primary': 'blue-400',
  'sidebar-primary-foreground': 'gray-990',
  'sidebar-accent': 'gray-900',
  'sidebar-accent-foreground': 'gray-50',
  'sidebar-border': 'gray-800',
  'sidebar-ring': 'blue-300',
  liked: 'rose-400',
  success: 'green-400',
  'rating-low': 'red-400',
  'rating-medium': 'amber-400',
  'rating-high': 'green-400',
  overlay: 'black-60',
  'overlay-foreground': 'white',
  'poster-fallback': 'gray-600',
  'window-close': 'red-400',
  'window-minimize': 'amber-400',
  'window-maximize': 'green-400',
} as const satisfies Theme;

/** Light: designed from the start, so every screen works in both (decision 9, THEME-1). */
const light = {
  background: 'white',
  foreground: 'gray-990',
  card: 'gray-50',
  'card-foreground': 'gray-990',
  popover: 'white',
  'popover-foreground': 'gray-990',
  primary: 'blue-700',
  'primary-foreground': 'white',
  secondary: 'gray-100',
  'secondary-foreground': 'gray-990',
  accent: 'gray-100',
  'accent-foreground': 'gray-990',
  muted: 'gray-100',
  'muted-foreground': 'gray-700',
  destructive: 'red-700',
  'destructive-foreground': 'white',
  border: 'gray-150',
  input: 'gray-600',
  ring: 'blue-700',
  sidebar: 'gray-50',
  'sidebar-foreground': 'gray-990',
  'sidebar-primary': 'blue-700',
  'sidebar-primary-foreground': 'white',
  'sidebar-accent': 'gray-150',
  'sidebar-accent-foreground': 'gray-990',
  'sidebar-border': 'gray-150',
  'sidebar-ring': 'blue-700',
  liked: 'rose-700',
  success: 'green-700',
  'rating-low': 'red-700',
  'rating-medium': 'amber-700',
  'rating-high': 'green-700',
  overlay: 'black-60',
  'overlay-foreground': 'white',
  'poster-fallback': 'gray-500',
  'window-close': 'red-400',
  'window-minimize': 'amber-400',
  'window-maximize': 'green-400',
} as const satisfies Theme;

/** Both themes, by the name the `data-theme` attribute uses. */
export const themes = { dark, light } as const satisfies Record<
  ThemeName,
  Theme
>;

/** The theme used when the root element has no `data-theme` attribute. */
export const defaultTheme: ThemeName = 'dark';

/**
 * Spacing roles, in steps of `spacing.step` (4 px). They don't change with the theme.
 * `p-page` reads better than `p-8`, and changing the page margin is one edit.
 */
export const spaceRoles = {
  page: 8, // 32 px: around a screen's content
  section: 12, // 48 px: between the sections of a screen
  gutter: 5, // 20 px: between posters in a grid
} as const;
