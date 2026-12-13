import fs from 'node:fs';
import path from 'node:path';
import { cn } from './utils';

/**
 * Reads the token names of one scale from the tokens' generated theme.css.
 *
 * @param scale - The part of the variable name before the token, such as `spacing` for `--spacing-page`.
 * @returns The token names in theme.css's `@theme` block, without the line-height companions.
 * @example
 * tokenNames('spacing'); // ['gutter', 'page', 'section']
 */
const tokenNames = (scale: string) => {
  // A path, not require.resolve: Jest maps every .css module to identity-obj-proxy (package.json).
  const css = fs.readFileSync(
    path.join(__dirname, '../../../../../packages/tokens/theme.css'),
    'utf8'
  );
  const theme = css.slice(css.indexOf('@theme {'));
  const block = theme.slice(0, theme.indexOf('\n}'));
  const pattern = new RegExp(`^\\s*--${scale}-([a-z0-9]+):`, 'gm');
  return [...block.matchAll(pattern)].map((match) => match[1]);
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
