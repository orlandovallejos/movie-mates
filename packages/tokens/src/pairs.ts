// The role pairs that sit on each other on screen, with the contrast A11Y-2 asks for. The tests check
// every pair in both themes, so a token change that fails one fails the build (THEME-2).
import type { ColorRole } from './roles.ts';

/** Normal text needs 4.5:1. Large text, icons, control borders and the focus ring need 3:1. */
export type MinimumRatio = 4.5 | 3;

/** One pair: a color drawn on top of another. */
export type ContrastPair = {
  /** The text, icon or line. */
  front: ColorRole;
  /** What it sits on. */
  back: ColorRole;
  /** The ratio A11Y-2 asks for. */
  min: MinimumRatio;
  /** For a see-through `back` (the overlay): the worst case that can show through it. */
  backdrop?: string;
};

/**
 * Builds a pair for each surface a color is drawn on.
 *
 * @param front - The text, icon or line role.
 * @param backs - Every role it sits on.
 * @param min - The ratio it needs.
 * @returns One pair per surface.
 * @example
 * on('ring', ['background', 'card'], 3);
 * // [{ front: 'ring', back: 'background', min: 3 }, { front: 'ring', back: 'card', min: 3 }]
 */
const on = (
  front: ColorRole,
  backs: ColorRole[],
  min: MinimumRatio
): ContrastPair[] => backs.map((back) => ({ front, back, min }));

/** The surfaces that most text, icons and controls are drawn on. */
const surfaces: ColorRole[] = [
  'background',
  'card',
  'popover',
  'muted',
  'secondary',
  'accent',
];

export const contrastPairs: ContrastPair[] = [
  // Text, 4.5:1
  ...on('foreground', surfaces, 4.5),
  ...on('card-foreground', ['card'], 4.5),
  ...on('popover-foreground', ['popover'], 4.5),
  ...on('muted-foreground', surfaces, 4.5),
  ...on('primary-foreground', ['primary'], 4.5),
  ...on('secondary-foreground', ['secondary'], 4.5),
  ...on('accent-foreground', ['accent'], 4.5),
  ...on('destructive-foreground', ['destructive'], 4.5),
  ...on('primary', ['background', 'card', 'popover'], 4.5), // links and ghost buttons
  ...on('destructive', ['background', 'card', 'popover'], 4.5), // error messages
  ...on('sidebar-foreground', ['sidebar', 'sidebar-accent'], 4.5),
  ...on('sidebar-primary-foreground', ['sidebar-primary'], 4.5),
  ...on('sidebar-accent-foreground', ['sidebar-accent'], 4.5),
  // Text over an image: assume the brightest image, pure white, shows through the scrim (A11Y-3)
  {
    front: 'overlay-foreground',
    back: 'overlay',
    min: 4.5,
    backdrop: '#ffffff',
  },

  // Icons, control borders and the focus ring, 3:1
  ...on('ring', surfaces, 3),
  ...on('sidebar-ring', ['sidebar', 'sidebar-accent'], 3),
  ...on('input', ['background', 'card', 'popover'], 3),
  ...on('sidebar-primary', ['sidebar', 'sidebar-accent'], 3), // the selected item's icon
  ...on('liked', surfaces, 3),
  ...on('success', ['background', 'card', 'popover'], 3),
  // The rating ring's arc: `muted` is the ring's own track, which the arc is drawn over
  ...on('rating-low', ['background', 'card', 'muted'], 3),
  ...on('rating-medium', ['background', 'card', 'muted'], 3),
  ...on('rating-high', ['background', 'card', 'muted'], 3),
];

/**
 * The roles that are in no pair, each with the reason. The tests fail for a role that is neither here nor in a
 * pair, so a new color can't go unchecked by accident.
 */
export const uncheckedRoles: Partial<Record<ColorRole, string>> = {
  border: 'a decorative divider; field and control borders use `input`',
  'sidebar-border': 'a decorative divider',
  'poster-fallback':
    'a poster tint: the app picks the text on it at runtime (A11Y-3)',
  'window-close': "copies macOS's own button, known by color and position",
  'window-minimize': "copies macOS's own button, known by color and position",
  'window-maximize': "copies macOS's own button, known by color and position",
};
