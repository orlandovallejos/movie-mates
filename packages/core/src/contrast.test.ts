import contrastHelper from './contrast';

const { contrastRatio, pickReadable, withOpacity } = contrastHelper;

const LIGHT_TEXT = '#f5f5f5';
const DARK_TEXT = '#101010';
const colors = [LIGHT_TEXT, DARK_TEXT];

describe('Contrast helper', () => {
  describe('contrastRatio', () => {
    it('should be 21 for black on white, in either order', () => {
      expect(contrastRatio('#000000', '#ffffff')).toBe(21);
      expect(contrastRatio('#ffffff', '#000000')).toBe(21);
    });

    // Known values: #767676 is the lightest gray that passes AA on white, #777777 just misses.
    it.each([
      ['#767676', 4.54],
      ['#777777', 4.47],
    ])('should measure %p on white as %p', (color, expected) => {
      expect(contrastRatio(color, '#ffffff')).toBe(expected);
    });

    it('should lay a see-through background over the backdrop first', () => {
      // Black at 60 % over white is #666666.
      expect(contrastRatio('#ffffff', '#00000099', '#ffffff')).toBe(5.74);
    });

    it('should read the short forms a CSS minifier writes', () => {
      expect(contrastRatio('#fff', '#0009', '#fff')).toBe(5.74);
    });

    it.each(['red', '', '#12345', 'var(--color-card)'])(
      'should reject %p',
      (value) => {
        expect(() => contrastRatio(value, '#ffffff')).toThrow(
          'is not a hex color'
        );
      }
    );
  });

  describe('withOpacity', () => {
    it('should add the opacity as the last two digits', () => {
      expect(withOpacity('#123456', 0.9)).toBe('#123456e6');
      expect(withOpacity('#fff', 0)).toBe('#ffffff00');
    });
  });

  describe('pickReadable', () => {
    it('should pick the dark text on a light color', () => {
      expect(pickReadable({ colors, background: '#fcdc4c' })).toBe(DARK_TEXT);
    });

    it('should pick the light text on a dark color', () => {
      expect(pickReadable({ colors, background: '#1d1da8' })).toBe(LIGHT_TEXT);
    });

    it('should pick nothing on a mid gray, where neither reaches 4.5:1', () => {
      expect(pickReadable({ colors, background: '#777777' })).toBeUndefined();
    });

    it('should count the worst backdrop behind a see-through color', () => {
      // Opaque, light text passes on this gray. At 90 %, a white image behind it brings it under 4.5:1.
      expect(pickReadable({ colors, background: '#6a6a6a' })).toBe(LIGHT_TEXT);
      expect(
        pickReadable({ colors, background: withOpacity('#6a6a6a', 0.9) })
      ).toBeUndefined();
    });

    it('should reject a mid-tone that some backdrop would hide', () => {
      // Over black and over white #757575 reads fine, but over a #757575 image it disappears.
      expect(
        pickReadable({ colors: ['#757575'], background: '#00000000' })
      ).toBeUndefined();
    });

    it('should take another minimum, such as 3 for large text', () => {
      expect(pickReadable({ colors, background: '#777777', minimum: 3 })).toBe(
        DARK_TEXT
      );
    });

    it('should pick nothing from no colors', () => {
      expect(
        pickReadable({ colors: [], background: '#ffffff' })
      ).toBeUndefined();
    });
  });
});
