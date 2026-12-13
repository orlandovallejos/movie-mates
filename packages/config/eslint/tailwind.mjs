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

/**
 * The patterns `no-restricted-classes` rejects: arbitrary values in square brackets, and CSS variables
 * in parentheses unless they're on the allow-list.
 *
 * @param {string[]} runtimeVariables - CSS variables a component sets at runtime, such as `--poster-tint`.
 * @returns {{ pattern: string, message: string }[]} The rule's `restrict` option.
 * @example
 * restrictedClasses(['--poster-tint']);
 * // [{ pattern: '\\[[^\\[\\]]*\\](?!:)', … }, { pattern: '\\((?!(?:[\\w-]+:)?(?:--poster-tint)\\))[^)]*\\)', … }]
 */
export const restrictedClasses = (runtimeVariables) => {
  const allowed = runtimeVariables.map(escapeRegExp).join('|');
  return [
    {
      // `top-[13px]`, `bg-[#123456]`, `[mask-type:alpha]`. A bracket right before `:` is a variant that
      // picks elements (`[&_svg]:size-4`, `has-[>svg]:px-3`, used by shadcn), not a value, so it's allowed.
      pattern: '\\[[^\\[\\]]*\\](?!:)',
      message: ARBITRARY_VALUE,
    },
    {
      // `bg-(--anything)` reads any CSS variable. Only the ones a component sets at runtime are allowed,
      // optionally with a type hint (`bg-(color:--poster-tint)`).
      pattern: allowed
        ? `\\((?!(?:[\\w-]+:)?(?:${allowed})\\))[^)]*\\)`
        : '\\([^)]*\\)',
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
