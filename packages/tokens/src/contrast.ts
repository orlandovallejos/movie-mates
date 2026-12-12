// WCAG 2.2 contrast, as A11Y-2 and THEME-2 in docs/product/non-functional.md use it. The formulas are
// the ones in the WCAG definitions of "relative luminance" and "contrast ratio":
// https://www.w3.org/TR/WCAG22/#dfn-relative-luminance

/** A color as red, green and blue channels from 0 to 255, plus an alpha from 0 to 1. */
export type Rgba = { r: number; g: number; b: number; a: number };

/**
 * Reads a hex color written with 6 or 8 digits (the last two are the alpha).
 *
 * @param hex - A color such as `#101010` or `#00000099`.
 * @returns Its channels, with an alpha of 1 when the color has none.
 * @example
 * parseHex('#ff000080'); // { r: 255, g: 0, b: 0, a: 0.502 }
 */
export const parseHex = (hex: string): Rgba => {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(hex);
  if (!match) {
    throw new Error(`"${hex}" is not a 6- or 8-digit hex color`);
  }
  const [rgb, alpha = 'ff'] = [match[1], match[2]];
  /**
   * Reads one channel from the 6 color digits.
   *
   * @param start - Where its two digits start: 0 red, 2 green, 4 blue.
   * @returns The channel, from 0 to 255.
   * @example
   * channel(0); // 255 for '#ff0000'
   */
  const channel = (start: number) => parseInt(rgb.slice(start, start + 2), 16);
  return {
    r: channel(0),
    g: channel(2),
    b: channel(4),
    a: Math.round((parseInt(alpha, 16) / 255) * 1000) / 1000,
  };
};

/**
 * Lays a see-through color over an opaque one, the way the screen shows it.
 *
 * @param top - The color in front; its alpha says how much of it shows.
 * @param backdrop - The opaque color behind it.
 * @returns The opaque color that results.
 * @example
 * composite(parseHex('#00000080'), parseHex('#ffffff')); // { r: 127, g: 127, b: 127, a: 1 }
 */
export const composite = (top: Rgba, backdrop: Rgba): Rgba => {
  /**
   * Mixes one channel by the top color's alpha.
   *
   * @param front - The top color's channel.
   * @param back - The backdrop's channel.
   * @returns The channel that shows.
   * @example
   * mix(0, 255); // 127 when the top color is black at 50 %
   */
  const mix = (front: number, back: number) =>
    Math.round(front * top.a + back * (1 - top.a));
  return {
    r: mix(top.r, backdrop.r),
    g: mix(top.g, backdrop.g),
    b: mix(top.b, backdrop.b),
    a: 1,
  };
};

/**
 * Says how bright an opaque color looks to the eye, from WCAG's definition.
 *
 * @param color - An opaque color (its alpha is ignored).
 * @returns 0 for black up to 1 for white.
 * @example
 * relativeLuminance(parseHex('#ffffff')); // 1
 */
export const relativeLuminance = ({ r, g, b }: Rgba): number => {
  /**
   * Undoes the sRGB gamma, so channels can be added up as light.
   *
   * @param channel - A channel from 0 to 255.
   * @returns Its linear value, from 0 to 1.
   * @example
   * linear(255); // 1
   */
  const linear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

/**
 * Measures the contrast between a text (or icon, or border) color and the color behind it.
 *
 * @param foreground - The text color, in hex. A see-through one is laid over the background first.
 * @param background - The color behind the text, in hex. A see-through one is laid over `backdrop`.
 * @param backdrop - What shows through a see-through background, such as the brightest possible image.
 * @returns The WCAG ratio, from 1 (no contrast) to 21 (black on white), rounded down to 2 decimals so
 *   a ratio never rounds up into a pass.
 * @example
 * contrastRatio('#747474', '#101010'); // 4.07 (the audit's poster year, just under 4.5)
 */
export const contrastRatio = (
  foreground: string,
  background: string,
  backdrop = '#000000'
): number => {
  const behind = composite(parseHex(background), parseHex(backdrop));
  const front = composite(parseHex(foreground), behind);
  const [light, dark] = [
    relativeLuminance(front),
    relativeLuminance(behind),
  ].sort((x, y) => y - x);
  return Math.floor(((light + 0.05) / (dark + 0.05)) * 100) / 100;
};
