import { contrastHelper } from '@movie-mates/core';
import { palette } from './base.ts';
import { contrastPairs, uncheckedRoles } from './pairs.ts';
import { colorRoles, defaultTheme, spaceRoles, themes } from './roles.ts';

const themeNames = Object.keys(themes) as (keyof typeof themes)[];

describe('themes', () => {
  it('has a dark and a light theme, dark by default (decision 9)', () => {
    expect(themeNames.sort()).toEqual(['dark', 'light']);
    expect(defaultTheme).toBe('dark');
  });

  describe.each(themeNames)('%s', (name) => {
    const theme = themes[name];

    it('maps every role, and nothing else', () => {
      expect(Object.keys(theme).sort()).toEqual([...colorRoles].sort());
    });

    it('points every role at a color in the palette', () => {
      const missing = Object.entries(theme).filter(
        ([, color]) => !(color in palette)
      );
      expect(missing).toEqual([]);
    });
  });
});

describe('palette', () => {
  it('has only colors that a role uses, so it stays small', () => {
    const used = new Set<string>(
      Object.values(themes).flatMap((theme) => Object.values(theme))
    );
    expect(Object.keys(palette).filter((color) => !used.has(color))).toEqual(
      []
    );
  });
});

describe('color roles', () => {
  it('are listed once each', () => {
    expect(new Set(colorRoles).size).toBe(colorRoles.length);
  });
});

describe('spacing roles', () => {
  it('are whole steps of the 4 px grid', () => {
    Object.values(spaceRoles).forEach((steps) =>
      expect(Number.isInteger(steps)).toBe(true)
    );
  });
});

// THEME-2: a pair that fails A11Y-2 in either theme fails the build.
describe('contrast (A11Y-2, THEME-2)', () => {
  it('checks only roles that exist', () => {
    const unknown = contrastPairs.filter(
      ({ front, back }) =>
        !colorRoles.includes(front) || !colorRoles.includes(back)
    );
    expect(unknown).toEqual([]);
  });

  it('has every role in a pair, or listed with the reason it is not', () => {
    const paired = new Set(
      contrastPairs.flatMap(({ front, back }) => [front, back])
    );
    // Exactly one of the two: a role that gets a pair has to leave the list.
    const wrong = colorRoles.filter(
      (role) => paired.has(role) === role in uncheckedRoles
    );
    expect(wrong).toEqual([]);
  });

  describe.each(themeNames)('%s', (name) => {
    const theme = themes[name];
    const cases = contrastPairs.map((pair) => ({
      ...pair,
      ratio: contrastHelper.contrastRatio(
        palette[theme[pair.front]],
        palette[theme[pair.back]],
        pair.backdrop
      ),
    }));

    it.each(cases)(
      '$front on $back is at least $min:1 (it is $ratio:1)',
      ({ ratio, min }) => {
        expect(ratio).toBeGreaterThanOrEqual(min);
      }
    );
  });
});
