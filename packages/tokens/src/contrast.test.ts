import {
  composite,
  contrastRatio,
  parseHex,
  relativeLuminance,
} from './contrast.ts';

describe('contrast', () => {
  describe('parseHex', () => {
    it('reads a 6-digit color as opaque', () => {
      expect(parseHex('#068eff')).toEqual({ r: 6, g: 142, b: 255, a: 1 });
    });

    it('reads the alpha from an 8-digit color', () => {
      expect(parseHex('#00000099')).toEqual({ r: 0, g: 0, b: 0, a: 0.6 });
    });

    it.each(['#fff', 'red', '#12345', '101010'])('rejects %p', (value) => {
      expect(() => parseHex(value)).toThrow('is not a 6- or 8-digit hex color');
    });
  });

  describe('composite', () => {
    it('mixes a half-transparent black over white into a mid gray', () => {
      expect(composite(parseHex('#00000080'), parseHex('#ffffff'))).toEqual({
        r: 127,
        g: 127,
        b: 127,
        a: 1,
      });
    });

    it('leaves an opaque color as it is', () => {
      expect(composite(parseHex('#068eff'), parseHex('#000000'))).toEqual(
        parseHex('#068eff')
      );
    });
  });

  describe('relativeLuminance', () => {
    it.each([
      ['#000000', 0],
      ['#ffffff', 1],
    ])('is %p for %p', (hex, expected) => {
      expect(relativeLuminance(parseHex(hex))).toBe(expected);
    });
  });

  describe('contrastRatio', () => {
    it('is 21 for black on white, in either order', () => {
      expect(contrastRatio('#000000', '#ffffff')).toBe(21);
      expect(contrastRatio('#ffffff', '#000000')).toBe(21);
    });

    // The audit (docs/design/audit.md) measured these two with another tool.
    it.each([
      ['#747474', '#101010', 4.07],
      ['#ffffff', '#068eff', 3.32],
    ])('matches the audit: %p on %p is %p', (front, back, expected) => {
      expect(contrastRatio(front, back)).toBe(expected);
    });

    it('lays a see-through background over the backdrop first', () => {
      // Black at 60 % over white is #666666, which white text beats by 5.74.
      expect(contrastRatio('#ffffff', '#00000099', '#ffffff')).toBe(5.74);
    });
  });
});
