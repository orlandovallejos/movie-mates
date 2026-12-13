/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/*
 * tailwind-merge knows Tailwind's default names (`p-4`, `text-sm`, `rounded-md`), not ours. Without this
 * it can't tell that `p-4` and `p-page` set the same padding, so it keeps both, and the one that comes later
 * in the CSS wins instead of the caller's. These are the token names that aren't Tailwind defaults, from
 * packages/tokens/theme.css. utils.test.ts reads that file and fails if one is missing here.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ['gutter', 'page', 'section'],
      'font-weight': ['regular', 'semibold'],
      ease: ['standard', 'enter', 'exit'],
    },
    classGroups: {
      duration: [{ duration: ['fast', 'normal', 'slow'] }],
    },
  },
  override: {
    // In Tailwind 4 a size such as `text-lg` sets the line height only when no `leading-*` class does,
    // so `leading-none text-lg` keeps both. tailwind-merge 3 still drops `leading-none` there, as in
    // Tailwind 3, unless told otherwise. `text-lg/7` (size and line height) still replaces `leading-*`.
    conflictingClassGroups: { 'font-size': [] },
  },
});

/**
 * Joins class names, skipping falsy ones, and drops the classes that a later one overrides. A component
 * puts its own classes first and the caller's `className` last, so the caller's win.
 * shadcn's components import it from this file (`lib/utils`).
 *
 * @param inputs - Class strings, or `false`, `null` and `undefined` to skip, or an object whose keys are
 *   added when their value is true, as `clsx` takes them.
 * @returns One class string without conflicts.
 * @example
 * cn('p-4 bg-card', isActive && 'bg-primary', 'p-page'); // 'bg-primary p-page' when isActive is true
 */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export default cn;
