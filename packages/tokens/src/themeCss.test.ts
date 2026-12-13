import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { colorRoles, defaultTheme, themes } from './roles.ts';
import { palette } from './base.ts';
import {
  buildThemeCss,
  declarations,
  fontName,
  GENERATED_HEADER,
  roleDeclarations,
  tokens,
} from './themeCss.ts';

/**
 * Cuts one block out of the CSS, from its opening line to the closing brace at the same depth.
 *
 * @param css - The whole file.
 * @param opening - The block's first line, such as `[data-theme='light'] {`.
 * @returns The block's text, or an empty string when it isn't there.
 * @example
 * block('a {\n  b {\n  }\n}\n', 'a {'); // 'a {\n  b {\n  }\n}'
 */
const block = (css: string, opening: string): string => {
  const start = css.indexOf(opening);
  if (start < 0) return '';
  let depth = 0;
  for (let i = start; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) return css.slice(start, i + 1);
    }
  }
  return css.slice(start);
};

describe('buildThemeCss', () => {
  const css = buildThemeCss();

  it('says it is generated, on the first line', () => {
    expect(css.split('\n')[0]).toBe(GENERATED_HEADER);
  });

  it('clears Tailwind’s defaults before adding the tokens', () => {
    const theme = block(css, '@theme {');
    [
      '--color-*: initial;',
      '--font-*: initial;',
      '--font-weight-*: initial;',
      '--transition-duration-*: initial;',
      '--text-*: initial;',
      '--radius-*: initial;',
      '--shadow-*: initial;',
      '--ease-*: initial;',
    ].forEach((line) => expect(theme).toContain(line));
    expect(theme.indexOf('--color-*: initial;')).toBeLessThan(
      theme.indexOf('--color-background:')
    );
  });

  it('keeps the palette out of @theme, so it makes no classes', () => {
    expect(block(css, '@theme {')).not.toMatch(/--palette-[a-z0-9-]+:/);
    Object.entries(palette).forEach(([name, hex]) => {
      expect(block(css, ':root {')).toContain(`--palette-${name}: ${hex};`);
    });
  });

  it.each(Object.keys(themes))(
    'maps every role in the %s theme block',
    (name) => {
      const themeBlock = block(css, `[data-theme='${name}'] {`);
      colorRoles.forEach((role) => {
        const color = themes[name as keyof typeof themes][role];
        expect(themeBlock).toContain(
          `--color-${role}: var(--palette-${color});`
        );
      });
    }
  );

  it('gives @theme the default theme’s roles, so a page without data-theme is dark', () => {
    expect(block(css, '@theme {')).toContain(
      roleDeclarations(themes[defaultTheme])
    );
  });

  it('writes the type scale with line heights, and spacing roles as steps', () => {
    const theme = block(css, '@theme {');
    expect(theme).toContain('--text-sm: 0.875rem;');
    expect(theme).toContain('--text-sm--line-height: 1.25rem;');
    expect(theme).toContain('--spacing: 0.25rem;');
    expect(theme).toContain('--spacing-page: calc(var(--spacing) * 8);');
    expect(theme).toContain(
      "--font-sans: 'League Spartan Variable', 'League Spartan', ui-sans-serif, system-ui, sans-serif;"
    );
  });

  it('puts durations in Tailwind’s namespace, so duration-fast is a class', () => {
    const theme = block(css, '@theme {');
    expect(theme).toContain('--transition-duration-fast: 100ms;');
    expect(theme).toContain(
      '--default-transition-duration: var(--transition-duration-normal);'
    );
    expect(css).not.toContain('@utility');
  });

  it('follows a changed token everywhere it is used', () => {
    const changed = buildThemeCss({
      ...tokens,
      palette: { ...tokens.palette, 'gray-950': '#123456' },
      spaceRoles: { ...tokens.spaceRoles, page: 10 },
    });
    expect(changed).toContain('--palette-gray-950: #123456;');
    expect(changed).toContain('--spacing-page: calc(var(--spacing) * 10);');
    expect(changed).not.toContain('#101010');
  });
});

describe('helpers', () => {
  it('indents declarations by depth', () => {
    expect(declarations([['radius-sm', '0.25rem']], 2)).toBe(
      '    --radius-sm: 0.25rem;'
    );
  });

  it.each([
    ['League Spartan', "'League Spartan'"],
    ['sans-serif', 'sans-serif'],
  ])('quotes %p as %p', (family, expected) => {
    expect(fontName(family)).toBe(expected);
  });
});

// CI runs this, so a token change without `npm run tokens` fails the build (#125).
describe('theme.css', () => {
  it('is up to date with the tokens (if not, run `npm run tokens`)', () => {
    const committed = readFileSync(join(__dirname, '..', 'theme.css'), 'utf8');
    expect(committed).toBe(buildThemeCss());
  });
});
