// WCAG 2.2 contrast, for colors that are only known while the app runs (A11Y-3 in
// docs/product/non-functional.md). The formulas are WCAG's "relative luminance" and "contrast ratio":
// https://www.w3.org/TR/WCAG22/#dfn-relative-luminance

/** A color as red, green and blue channels from 0 to 255, plus an alpha from 0 to 1. */
type Rgba = { r: number; g: number; b: number; a: number };

/** What WCAG AA asks of normal text. */
const MINIMUM_FOR_TEXT = 4.5;

/** The darkest and the brightest thing that can be behind a see-through color. */
const EXTREMES = ['#000000', '#ffffff'];

/**
 * Reads a hex color. It takes the short forms too, because CSS minifiers write `#ffffff` as `#fff`.
 *
 * @param hex - A color with 3, 4, 6 or 8 digits; with 4 or 8, the end is the alpha.
 * @returns Its channels, with an alpha of 1 when the color has none. Throws when it isn't a hex color.
 * @example
 * parseHex('#ff000080'); // { r: 255, g: 0, b: 0, a: 0.5019607843137255 }
 */
const parseHex = (hex: string): Rgba => {
  if (!/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) {
    throw new Error(`"${hex}" is not a hex color`);
  }
  const digits = hex.slice(1);
  const pairs =
    digits.length <= 4
      ? [...digits].map((digit) => digit + digit)
      : (digits.match(/../g) ?? []);
  const [r, g, b, a = 255] = pairs.map((pair) => parseInt(pair, 16));
  return { r, g, b, a: a / 255 };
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
const composite = (top: Rgba, backdrop: Rgba): Rgba => {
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
 * Says how bright an opaque color looks to the eye. Green counts most and blue least, as in our eyes.
 *
 * @param color - An opaque color (its alpha is ignored).
 * @returns 0 for black up to 1 for white.
 * @example
 * relativeLuminance(parseHex('#ffffff')); // 1
 */
const relativeLuminance = ({ r, g, b }: Rgba): number => {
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
 * @param backdrop - The opaque color that shows through a see-through background.
 * @returns The WCAG ratio, from 1 (no contrast) to 21 (black on white), rounded down to 2 decimals so
 *   a ratio never rounds up into a pass.
 * @example
 * contrastRatio('#ffffff', '#777777'); // 4.47, just under the 4.5 that normal text needs
 */
const contrastRatio = (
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

/**
 * Makes a color see-through.
 *
 * @param hex - An opaque color, with 3 or 6 digits.
 * @param opacity - How much of it shows, from 0 to 1.
 * @returns The color with 8 digits, the last two being the opacity.
 * @example
 * withOpacity('#123456', 0.9); // '#123456e6'
 */
const withOpacity = (hex: string, opacity: number): string => {
  const { r, g, b } = parseHex(hex);
  const channels = [r, g, b, Math.round(opacity * 255)];
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
};

/**
 * Measures the least contrast a text color can have on a background, whatever is behind that background. The
 * worst case is a black or a white backdrop, unless the text's own brightness falls between the two: then some
 * gray backdrop makes the background as bright as the text, and nothing is left to read.
 *
 * @param color - An opaque text color, in hex.
 * @param background - The color behind the text, in hex. It may be see-through.
 * @returns The WCAG ratio in the worst case, from 1 to 21.
 * @example
 * worstRatio('#ffffff', '#00000099'); // 5.74, over a white image
 * worstRatio('#757575', '#00000000'); // 1, over an image of that same gray
 */
const worstRatio = (color: string, background: string): number => {
  const text = relativeLuminance(parseHex(color));
  const [darkest, brightest] = EXTREMES.map((backdrop) =>
    relativeLuminance(composite(parseHex(background), parseHex(backdrop)))
  );
  if (text > darkest && text < brightest) {
    return 1;
  }
  return Math.min(
    ...EXTREMES.map((backdrop) => contrastRatio(color, background, backdrop))
  );
};

type PickReadableParams = {
  /** The text colors to choose from, in hex and opaque. */
  colors: string[];
  /** The color behind the text, in hex. It may be see-through (`#123456e6`). */
  background: string;
  /** The ratio to reach: 4.5 by default, or 3 for large text and icons (A11Y-2). */
  minimum?: number;
};

/**
 * Picks the text color that reads best on a background. When the background is see-through, what's behind it
 * isn't known (a photo, say), so each color counts with the least contrast it can have there.
 *
 * @param params - The `colors` to choose from, the `background`, and the `minimum` ratio (4.5 by default).
 * @returns The best color, or `undefined` when none reaches the minimum: the background needs a layer over it.
 * @example
 * pickReadable({ colors: ['#ffffff', '#000000'], background: '#fcdc4c' }); // '#000000'
 * pickReadable({ colors: ['#ffffff', '#000000'], background: '#808080e6' }); // undefined
 */
const pickReadable = ({
  colors,
  background,
  minimum = MINIMUM_FOR_TEXT,
}: PickReadableParams): string | undefined => {
  const [best] = colors
    .map((color) => ({ color, ratio: worstRatio(color, background) }))
    .sort((x, y) => y.ratio - x.ratio);
  return best && best.ratio >= minimum ? best.color : undefined;
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default {
  contrastRatio,
  pickReadable,
  withOpacity,
};
