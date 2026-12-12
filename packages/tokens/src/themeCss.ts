// Turns the tokens into theme.css, the file every client imports (ADR 5). This module only builds the
// text; scripts/writeTheme.ts writes it to disk, so the tests can check the text without touching files.
import {
  duration,
  easing,
  fontFamily,
  fontSize,
  fontWeight,
  palette,
  radius,
  shadow,
  spacing,
} from './base.ts';
import { colorRoles, defaultTheme, spaceRoles, themes } from './roles.ts';
import type { ColorRole, Theme, ThemeName } from './roles.ts';

/** Everything the generator reads. The tests pass a changed copy to see the output follow. */
export type Tokens = {
  palette: Record<string, string>;
  themes: Record<ThemeName, Theme>;
  defaultTheme: ThemeName;
  fontFamily: Record<string, readonly string[]>;
  fontSize: Record<string, { size: string; lineHeight: string }>;
  fontWeight: Record<string, number>;
  spacing: { step: string };
  spaceRoles: Record<string, number>;
  radius: Record<string, string>;
  shadow: Record<string, string>;
  duration: Record<string, string>;
  easing: Record<string, string>;
};

/** The tokens as they are in base.ts and roles.ts. */
export const tokens: Tokens = {
  palette,
  themes,
  defaultTheme,
  fontFamily,
  fontSize,
  fontWeight,
  spacing,
  spaceRoles,
  radius,
  shadow,
  duration,
  easing,
};

/** The first line of theme.css, so nobody edits it by hand. */
export const GENERATED_HEADER =
  '/* Generated from packages/tokens/src by `npm run tokens`. Do not edit: change the tokens and run it again. */';

/**
 * Writes CSS custom properties, one per line, indented for a block.
 *
 * @param entries - Pairs of a property name (without the `--`) and its value.
 * @param depth - How many blocks deep the lines sit (2 spaces each).
 * @returns The lines, joined.
 * @example
 * declarations([['radius-sm', '0.25rem']]); // '  --radius-sm: 0.25rem;'
 * declarations([['radius-sm', '0.25rem']], 2); // '    --radius-sm: 0.25rem;'
 */
export const declarations = (
  entries: [string, string | number][],
  depth = 1
): string =>
  entries
    .map(([name, value]) => `${'  '.repeat(depth)}--${name}: ${value};`)
    .join('\n');

/**
 * Quotes a font family name that has a space, as CSS needs.
 *
 * @param family - A family name or a generic keyword.
 * @returns The name as it goes in a `font-family` list.
 * @example
 * fontName('League Spartan'); // "'League Spartan'"
 * fontName('sans-serif'); // 'sans-serif'
 */
export const fontName = (family: string): string =>
  family.includes(' ') ? `'${family}'` : family;

/**
 * Maps every color role to a palette variable, for one theme.
 *
 * @param theme - The theme's role-to-palette table.
 * @param depth - How many blocks deep the lines sit.
 * @returns One `--color-<role>` declaration per role, in the order of `colorRoles`.
 * @example
 * roleDeclarations(themes.dark).split('\n')[0];
 * // '  --color-background: var(--palette-gray-950);'
 */
export const roleDeclarations = (theme: Theme, depth = 1): string =>
  declarations(
    colorRoles.map((role: ColorRole) => [
      `color-${role}`,
      `var(--palette-${theme[role]})`,
    ]),
    depth
  );

/**
 * Builds theme.css from the tokens.
 *
 * Three parts:
 * - the palette as plain CSS variables, which make no classes, so components can only use roles;
 * - Tailwind's `@theme`, which clears Tailwind's own colors, fonts, sizes, radii, shadows and easings
 *   and puts ours in their place, with the default theme's roles;
 * - one block per theme, picked by the root element's `data-theme` attribute.
 *
 * @param source - The tokens; the real ones unless a test passes others.
 * @returns The whole file, ending in a newline.
 * @example
 * buildThemeCss().startsWith(GENERATED_HEADER); // true
 */
export const buildThemeCss = (source: Tokens = tokens): string => {
  const themeNames = Object.keys(source.themes) as ThemeName[];
  const themeBlocks = themeNames.map(
    (name) =>
      `  [data-theme='${name}'] {\n${roleDeclarations(source.themes[name], 2)}\n  }`
  );

  return `${GENERATED_HEADER}

/* Base colors: plain variables, not classes. Components use the roles below. */
@layer theme {
  :root {
${declarations(
  Object.entries(source.palette).map(([name, hex]) => [`palette-${name}`, hex]),
  2
)}
${declarations(
  Object.entries(source.duration).map(([name, value]) => [
    `duration-${name}`,
    value,
  ]),
  2
)}
  }
}

/* Tailwind's theme: each variable here becomes classes (bg-card, text-sm, rounded-md, p-page). */
@theme {
  /* Clear Tailwind's defaults, so a class that isn't a token doesn't exist. */
  --color-*: initial;
  --font-*: initial;
  --text-*: initial;
  --radius-*: initial;
  --shadow-*: initial;
  --ease-*: initial;

${declarations(Object.entries(source.fontFamily).map(([name, families]) => [`font-${name}`, families.map(fontName).join(', ')]))}
${declarations(
  Object.entries(source.fontSize).flatMap(([name, { size, lineHeight }]) => [
    [`text-${name}`, size],
    [`text-${name}--line-height`, lineHeight],
  ])
)}
${declarations(Object.entries(source.fontWeight).map(([name, weight]) => [`font-weight-${name}`, weight]))}

  --spacing: ${source.spacing.step};
${declarations(Object.entries(source.spaceRoles).map(([name, steps]) => [`spacing-${name}`, `calc(var(--spacing) * ${steps})`]))}

${declarations(Object.entries(source.radius).map(([name, value]) => [`radius-${name}`, value]))}
${declarations(Object.entries(source.shadow).map(([name, value]) => [`shadow-${name}`, value]))}
${declarations(Object.entries(source.easing).map(([name, value]) => [`ease-${name}`, value]))}
  --default-transition-duration: var(--duration-normal);
  --default-transition-timing-function: var(--ease-standard);

  /* Color roles, with the default theme (${source.defaultTheme}) */
${roleDeclarations(source.themes[source.defaultTheme])}
}

/* Each theme, picked by <html data-theme="…">. A page without the attribute gets ${source.defaultTheme}. */
@layer theme {
${themeBlocks.join('\n\n')}
}

/* Durations have no Tailwind namespace, so each one gets its own class (duration-fast), set the way
   Tailwind's own duration classes are, so it works together with the transition class. */
${Object.keys(source.duration)
  .map(
    (name) =>
      `@utility duration-${name} {\n  --tw-duration: var(--duration-${name});\n  transition-duration: var(--duration-${name});\n}`
  )
  .join('\n\n')}
`;
};
