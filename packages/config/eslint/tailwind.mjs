// ESLint settings for Tailwind classes: only the design tokens' classes are allowed (ADR 5, #130).
// Each client passes its own Tailwind entry file, so web and mobile reuse these rules with their theme.
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';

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

/**
 * ESLint settings that allow only the classes the token theme defines. A palette class such as
 * `bg-red-500` is unknown (the theme clears Tailwind's palette), and an arbitrary value such as
 * `top-[13px]` is rejected.
 *
 * @param {object} options - Where the rules apply and which theme they read.
 * @param {string[]} options.files - The files to check, such as `['apps/desktop/src/renderer/**\/*.tsx']`.
 * @param {string} options.entryPoint - Absolute path to the CSS file that imports Tailwind and the tokens.
 * @param {string[]} [options.runtimeVariables] - CSS variables set at runtime that classes may read,
 *   each listed with a comment in the caller's config.
 * @param {string[]} [options.legacyClasses] - Class names that aren't Tailwind's, still used by styles
 *   that haven't moved yet. Anchored, so `title` ignores only `title`.
 * @returns {import('eslint').Linter.Config[]} Flat config objects to spread into eslint.config.mjs.
 * @example
 * tailwind({
 *   files: ['apps/desktop/src/renderer/**\/*.{ts,tsx}'],
 *   entryPoint: '/repo/apps/desktop/src/renderer/tailwind.global.css',
 *   runtimeVariables: ['--poster-tint'],
 * });
 * // [{ files: [...], plugins: { 'better-tailwindcss': … }, settings: {...}, rules: {...} }]
 */
export const tailwind = ({
  files,
  entryPoint,
  runtimeVariables = [],
  legacyClasses = [],
}) => [
  {
    files,
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': { entryPoint },
    },
    rules: {
      'better-tailwindcss/no-unknown-classes': [
        'error',
        { ignore: legacyClasses.map((name) => `^${escapeRegExp(name)}$`) },
      ],
      'better-tailwindcss/no-restricted-classes': [
        'error',
        { restrict: restrictedClasses(runtimeVariables) },
      ],
    },
  },
];

export default tailwind;
