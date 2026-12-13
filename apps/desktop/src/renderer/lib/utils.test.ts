import fs from 'node:fs';
import path from 'node:path';
import { cn } from './utils';

/**
 * Reads the `@theme` block of the tokens' generated theme.css, where every class-making variable is.
 *
 * @returns The text between `@theme {` and its closing brace.
 * @example
 * themeBlock(); // '@theme {\n  --color-*: initial;\n  …'
 */
const themeBlock = () => {
  // A path, not require.resolve: Jest maps every .css module to identity-obj-proxy (package.json).
  const css = fs.readFileSync(
    path.join(__dirname, '../../../../../packages/tokens/theme.css'),
    'utf8'
  );
  const theme = css.slice(css.indexOf('@theme {'));
  return theme.slice(0, theme.indexOf('\n}'));
};

/**
 * Reads the token names of one scale from theme.css, in the order they appear there.
 *
 * @param scale - The part of the variable name before the token, such as `spacing` for `--spacing-page`.
 * @returns The token names, without the line-height companions (`--text-xs--line-height`).
 * @example
 * tokenNames('spacing'); // ['page', 'section', 'gutter']
 */
const tokenNames = (scale: string) => {
  // Names may have hyphens (`page-wide`), but not two in a row, which starts a companion.
  const pattern = new RegExp(
    `^\\s*--${scale}-([a-z0-9]+(?:-[a-z0-9]+)*):`,
    'gm'
  );
  return [...themeBlock().matchAll(pattern)].map((match) => match[1]);
};

describe('cn', () => {
  it('joins classes and skips falsy ones', () => {
    expect(cn('p-4', false, undefined, null, { 'bg-card': true })).toBe(
      'p-4 bg-card'
    );
  });

  it("lets the caller's class win over the component's", () => {
    expect(cn('p-4 bg-card text-foreground', 'bg-primary')).toBe(
      'p-4 text-foreground bg-primary'
    );
  });

  it('keeps a font family and a weight, which set different properties', () => {
    expect(cn('font-sans', 'font-regular')).toBe('font-sans font-regular');
  });

  it('keeps a line height before a text size, as Tailwind 4 does', () => {
    expect(cn('leading-none', 'text-lg')).toBe('leading-none text-lg');
    expect(cn('leading-none', 'text-lg/7')).toBe('text-lg/7');
  });

  it('keeps a text size and a text color, which set different properties', () => {
    expect(cn('text-sm', 'text-muted-foreground')).toBe(
      'text-sm text-muted-foreground'
    );
  });

  // Each scale, the class prefix it uses, and a Tailwind default to compare with when it has one.
  // Objects, not arrays: Jest reads a row shorter than the function's parameters as a `done` callback.
  const scales: { scale: string; prefix: string; fallback?: string }[] = [
    { scale: 'spacing', prefix: 'p', fallback: '4' },
    { scale: 'font-weight', prefix: 'font' },
    { scale: 'ease', prefix: 'ease', fallback: 'linear' },
    { scale: 'transition-duration', prefix: 'duration', fallback: '200' },
    { scale: 'text', prefix: 'text' },
    { scale: 'radius', prefix: 'rounded' },
    { scale: 'shadow', prefix: 'shadow' },
  ];

  // A new kind of token in theme.css (say `--leading-*`) must be added to `scales`, and to cn() if its
  // names aren't Tailwind's.
  it('covers every scale in theme.css', () => {
    const covered = [
      ...scales.map(({ scale }) => `--${scale}-`),
      '--color-', // tailwind-merge takes any name after bg-, text-… as a color
      '--default-', // settings, not classes
    ];
    const variables = [...themeBlock().matchAll(/^\s*(--[a-z0-9-]+):/gm)]
      .map((match) => match[1])
      // `--spacing` is the step itself; `--font-sans` is a family with a default name
      .filter((name) => !['--spacing', '--font-sans'].includes(name));
    expect(
      variables.filter(
        (name) => !covered.some((prefix) => name.startsWith(prefix))
      )
    ).toEqual([]);
  });

  it.each(scales)(
    'merges every $scale token in theme.css ($prefix-…)',
    ({ scale, prefix, fallback }) => {
      const names = tokenNames(scale);
      expect(names.length).toBeGreaterThan(0);
      const candidates = fallback ? [...names, fallback] : names;
      names.forEach((name) => {
        const other = candidates.find((candidate) => candidate !== name);
        expect(cn(`${prefix}-${other}`, `${prefix}-${name}`)).toBe(
          `${prefix}-${name}`
        );
      });
    }
  );
});
