// ESLint settings for the design tokens (ADR 5): only the tokens' classes (#130), and no hard-coded
// color or pixel value in an inline style or a CSS file (#240). Each client passes its own Tailwind entry
// file, so web and mobile reuse these rules with their theme.
import css from '@eslint/css';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import { tailwind4 } from 'tailwind-csstree';
// eslint-disable-next-line import/extensions -- no bundler here, so Node needs the .mjs
import { restrictedSyntax } from './base.mjs';

const ARBITRARY_VALUE =
  'Use a token class instead of an arbitrary value (ADR 5). If no token fits, add one in packages/tokens.';

/**
 * Escapes a string so it matches itself, character for character, inside a regular expression.
 *
 * @param {string} text - Any text, such as a CSS variable name.
 * @returns {string} The text with every regular-expression character escaped.
 * @example
 * escapeRegExp('--poster-tint'); // '--poster-tint' (hyphens need no escape)
 * escapeRegExp('a.b'); // 'a\\.b'
 */
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/*
 * A class is its variants, each ending in `:`, then the utility: `hover:[&_svg]:bg-card` is the variants
 * `hover:` and `[&_svg]:`, and the utility `bg-card`. Brackets and parentheses in a variant pick elements
 * (`[&_svg:not([class*='size-'])]:`, shadcn's Button, or `[&:not(.hidden)]:`) or a condition
 * (`supports-[display:grid]:`), so they're allowed. Only the utility is checked for a value.
 *
 * VARIANT matches one variant, with brackets nested up to two levels. SKIP passes all the variants at the
 * start of the class: the lookahead captures them and `\1` consumes exactly that capture, so the regular
 * expression can't back up and count part of a variant as the utility.
 */
const VARIANT = String.raw`(?:[^:\[\]()]|\[(?:[^\[\]]|\[[^\[\]]*\])*\]|\([^()]*\))+:`;
const SKIP = String.raw`^(?=((?:${VARIANT})*))\1`;

/**
 * The patterns `no-restricted-classes` rejects: arbitrary values in square brackets, arbitrary
 * breakpoints, numeric durations, and CSS variables in parentheses unless they're on the allow-list.
 *
 * @param {string[]} runtimeVariables - CSS variables a component sets at runtime, such as `--poster-tint`.
 * @returns {{ pattern: string, message: string }[]} The rule's `restrict` option, four patterns.
 * @example
 * restrictedClasses(['--poster-tint']).map(({ pattern }) => new RegExp(pattern).test('top-[13px]'));
 * // [true, false, false, false]: only the first pattern, arbitrary values, matches
 */
export const restrictedClasses = (runtimeVariables) => {
  const allowed = runtimeVariables.map(escapeRegExp).join('|');
  return [
    {
      // `top-[13px]`, `bg-[#123456]`, `hover:top-[13px]`, `bg-card/[0.5]`, `[mask-type:alpha]`.
      pattern: String.raw`${SKIP}.*\[`,
      message: ARBITRARY_VALUE,
    },
    {
      // `min-[900px]:p-4`, `@[400px]:p-4`: a hard-coded screen or container width.
      pattern: String.raw`(?:^|:)(?:@?(?:min|max)-|@)\[`,
      message:
        "Use one of the theme's breakpoints (sm:, md:, lg:…) instead of an arbitrary one (ADR 5).",
    },
    {
      // `duration-200` is a valid Tailwind class, but motion comes from the tokens.
      pattern: String.raw`(?:^|:)duration-\d`,
      message:
        'Use duration-fast, duration-normal or duration-slow (the motion tokens).',
    },
    {
      // `bg-(--anything)` reads any CSS variable. Only the ones a component sets at runtime are allowed,
      // optionally with a type hint (`bg-(color:--poster-tint)`) or an opacity (`bg-(--poster-tint)/50`).
      pattern: allowed
        ? String.raw`${SKIP}[^(]*\((?!(?:[\w-]+:)?(?:${allowed})\))`
        : String.raw`${SKIP}[^(]*\(`,
      message: `${ARBITRARY_VALUE} Runtime values are read with bg-(--name) only for the variables listed in eslint.config.mjs.`,
    },
  ];
};

/*
 * Values a token should give instead, as regular-expression sources:
 * - a hex color of 3, 4, 6 or 8 digits (`#fff`, `#12345678`), not followed by a letter, digit or `-`, so
 *   an SVG reference such as `url(#fade-mask)` isn't taken for one;
 * - a color function: `rgb()`, `hsl()`, `oklch()` and the rest (`color-mix()` passes: it mixes tokens);
 * - a length in pixels (`13px`, `0.5px`).
 */
const COLOR_FUNCTIONS = 'rgba?|hsla?|hwb|lab|lch|oklab|oklch';
const HEX_OR_COLOR = String.raw`#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w-])|\b(?:${COLOR_FUNCTIONS})\(`;
const PX = String.raw`\dpx\b`;

const COLOR_MESSAGE =
  'Use a color token (a class such as bg-card, or var(--color-…) in CSS) instead of a hex color or a color function such as rgb() (ADR 5).';
const PX_MESSAGE =
  'Use a token (a class such as p-4, or rem in CSS) instead of a px value (ADR 5).';

/**
 * The inline-style values `no-restricted-syntax` rejects in JSX. An inline style is only for values
 * known at runtime (ADR 5), so a hard-coded color or size there should be a token class instead:
 * hex colors and color functions, `px` lengths, and numbers other than 0 written as a property's value
 * (directly, negative, or as a branch of `?:`, `&&` or `||`). A style may set a CSS variable only if
 * it's on the allow-list of runtime variables.
 *
 * @param {string[]} runtimeVariables - CSS variables a component sets at runtime, such as `--poster-tint`.
 * @returns {{ selector: string, message: string }[]} Entries for `no-restricted-syntax`, four selectors.
 * @example
 * restrictedStyles(['--poster-tint']).at(-1).selector;
 * // "JSXAttribute[name.name='style'] Property > Literal.key[value=/^--(?!(?:poster-tint)$)/]"
 */
export const restrictedStyles = (runtimeVariables) => {
  const inStyle = "JSXAttribute[name.name='style']";
  const allowed = runtimeVariables
    .map((name) => escapeRegExp(name.replace(/^--/, '')))
    .join('|');
  return [
    {
      // style={{ color: '#fff' }}, style={{ boxShadow: `0 0 4px ${'rgba(0,0,0,.5)'}` }}
      selector: `${inStyle} :matches(Literal[value=/${HEX_OR_COLOR}/i], TemplateElement[value.raw=/${HEX_OR_COLOR}/i])`,
      message: COLOR_MESSAGE,
    },
    {
      // style={{ top: '13px' }}, style={{ width: `calc(100% - 8px)` }}
      selector: `${inStyle} :matches(Literal[value=/${PX}/i], TemplateElement[value.raw=/${PX}/i])`,
      message: PX_MESSAGE,
    },
    {
      // style={{ top: 13 }}, { marginTop: -8 }, { top: open ? 8 : 0 }, { zIndex: 10 }. 0 is the same in
      // every unit, so it passes.
      selector: [
        'Property > Literal.value',
        'Property > UnaryExpression.value > Literal',
        'Property > :matches(ConditionalExpression, LogicalExpression).value > Literal',
        'Property > :matches(ConditionalExpression, LogicalExpression).value > UnaryExpression > Literal',
      ]
        .map((number) => `${inStyle} ${number}[value>0]`)
        .join(', '),
      message:
        'Use a token class instead of a number in a style (ADR 5): React adds px to a length (top: 13 is 13px), and opacity, z-index and flex have token classes too.',
    },
    {
      // style={{ '--other': value }}: only the listed runtime variables.
      selector: allowed
        ? `${inStyle} Property > Literal.key[value=/^--(?!(?:${allowed})$)/]`
        : `${inStyle} Property > Literal.key[value=/^--/]`,
      message:
        'Set only the runtime CSS variables listed in eslint.config.mjs. Add a new one there, with a comment saying who sets it.',
    },
  ];
};

/*
 * The CSS values `no-restricted-syntax` rejects in CSS files, as @eslint/css's selectors: hex and
 * `rgb()` colors and `px` lengths. CSS parses a custom property's value (`--x: #fff`) as raw text, not as
 * a color, so the last selector checks that text too.
 */
export const restrictedCss = [
  { selector: 'Hash', message: COLOR_MESSAGE },
  {
    selector: `Function[name=/^(?:${COLOR_FUNCTIONS})$/i]`,
    message: COLOR_MESSAGE,
  },
  { selector: 'Dimension[unit=/^px$/i]', message: PX_MESSAGE },
  {
    selector: `Declaration[property=/^--/] Raw[value=/${HEX_OR_COLOR}/i]`,
    message: COLOR_MESSAGE,
  },
  {
    selector: `Declaration[property=/^--/] Raw[value=/${PX}/i]`,
    message: PX_MESSAGE,
  },
];

/**
 * ESLint settings that allow only the classes the token theme defines. A palette class such as
 * `bg-red-500` is unknown (the theme clears Tailwind's palette), and an arbitrary value such as
 * `top-[13px]` is rejected.
 *
 * @param {object} options - Where the rules apply and which theme they read.
 * @param {string[]} options.files - The files to check, such as `['apps/desktop/src/renderer/**\/*.tsx']`.
 * @param {string} options.entryPoint - Absolute path to the CSS file that imports Tailwind and the tokens.
 * @param {string[]} [options.runtimeVariables] - CSS variables set at runtime that classes may read
 *   and inline styles may set, each listed with a comment in the caller's config.
 * @param {string[]} [options.cssFiles] - CSS files to check for hex, `rgb()` and `px` values, such as
 *   `['apps/desktop/src/**\/*.css']`. Leave out generated files, such as the tokens' theme.css.
 * @returns {import('eslint').Linter.Config[]} Flat config objects to spread into eslint.config.mjs.
 * @example
 * tailwind({
 *   files: ['apps/desktop/src/renderer/**\/*.{ts,tsx}'],
 *   entryPoint: '/repo/apps/desktop/src/renderer/tailwind.global.css',
 *   runtimeVariables: ['--poster-tint'],
 *   cssFiles: ['apps/desktop/src/**\/*.css'],
 * });
 * // [{ files: [...], plugins: { 'better-tailwindcss': … }, settings: {...}, rules: {...} }, { files: […css], language: 'css/css', … }]
 */
export const tailwind = ({
  files,
  entryPoint,
  runtimeVariables = [],
  cssFiles = [],
}) => [
  {
    files,
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': { entryPoint },
    },
    rules: {
      'better-tailwindcss/no-unknown-classes': 'error',
      'better-tailwindcss/no-restricted-classes': [
        'error',
        { restrict: restrictedClasses(runtimeVariables) },
      ],
      // The base preset's entries first: this replaces its list for these files.
      'no-restricted-syntax': [
        'error',
        ...restrictedSyntax,
        ...restrictedStyles(runtimeVariables),
      ],
    },
  },
  ...(cssFiles.length
    ? [
        {
          files: cssFiles,
          plugins: { css },
          language: 'css/css',
          // Tailwind's own syntax (@theme, @utility…), so the files parse. Tolerant: tailwind-csstree
          // doesn't know `source(none)` on an @import yet, and would fail the whole file on it.
          languageOptions: { customSyntax: tailwind4, tolerant: true },
          rules: { 'no-restricted-syntax': ['error', ...restrictedCss] },
        },
      ]
    : []),
];

export default tailwind;
