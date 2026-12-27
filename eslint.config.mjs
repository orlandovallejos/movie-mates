// ESLint flat config for the whole repo. The shared presets live in packages/config; this file only
// says which presets apply to which files, and what is specific to this repo.
import path from 'node:path';
import {
  base,
  prettier,
  SCRIPT_FILES,
  scriptsOnly,
  tests,
} from '@movie-mates/config/eslint/base';
import reactConfig from '@movie-mates/config/eslint/react';
import tailwind from '@movie-mates/config/eslint/tailwind';

export default [
  {
    ignores: [
      'node_modules/',
      '**/coverage/',
      'apps/desktop/release/app/dist/',
      'apps/desktop/release/build/',
      'apps/desktop/storybook-static/',
      'apps/desktop/screenshots/report/',
      'apps/desktop/screenshots/results/',
      // ESLint 7 skipped dot-folders, so the build scripts were never linted. Kept that way.
      'apps/desktop/.erb/',
    ],
  },

  // The JavaScript and TypeScript presets, kept off the CSS files that tailwind() lints below.
  ...scriptsOnly([...base, ...reactConfig]),

  {
    files: SCRIPT_FILES,
    settings: {
      'import/resolver': {
        // Absolute, so it works whether ESLint runs from the root (lint-staged) or from the app.
        typescript: {
          project: path.join(import.meta.dirname, 'apps/desktop/tsconfig.json'),
        },
        node: {},
      },
    },
  },

  ...tests(['**/*.test.{ts,tsx}', 'apps/desktop/src/setupTests.ts']),

  // A story file exports its stories by name and has no default export, even when it has only one story.
  {
    files: ['**/*.stories.tsx'],
    rules: { 'import/prefer-default-export': 'off' },
  },

  // Only the design tokens' classes in the renderer (#130, ADR 5), and no hex, rgb() or px value in its
  // inline styles and CSS files (#240).
  ...tailwind({
    files: ['apps/desktop/src/renderer/**/*.{ts,tsx}'],
    entryPoint: path.join(
      import.meta.dirname,
      'apps/desktop/src/renderer/tailwind.global.css'
    ),
    // CSS variables that components set at runtime, which classes may read with `bg-(--name)`. Each one
    // says who sets it.
    runtimeVariables: [
      // PosterItem and MovieView's header: the poster's vibrant color (node-vibrant); PosterItem also
      // uses its dark vibrant color, for the hover glow
      '--poster-tint',
      '--poster-tint-dark',
      // Radix, on Menu's panel: the height left between its button and the edge of the window
      '--radix-dropdown-menu-content-available-height',
      // The same, on AddToListButton's panel
      '--radix-popover-content-available-height',
    ],
    // The tokens' own theme.css is where the values are written, so it isn't listed.
    cssFiles: ['apps/desktop/src/**/*.css', 'apps/desktop/.storybook/*.css'],
  }),

  // Scripts outside the workspaces, the tokens' generator, the screenshot tests, and Claude's tools
  // (claude-tools/README.md) run in Node or in headless Chromium, so the browser support list doesn't
  // apply, and they report progress on the console.
  {
    files: [
      'scripts/**/*.{js,mjs}',
      'packages/tokens/scripts/**/*.ts',
      'apps/desktop/screenshots/*.{ts,mjs}',
      'claude-tools/**/*.{js,mjs}',
    ],
    rules: {
      'compat/compat': 'off',
      'no-console': 'off',
    },
  },

  // The tokens run in Node as they are, by stripping the types (packages/tokens/README.md), and Node
  // only finds a file by its full name. So relative imports there must say `.ts`: the opposite of the
  // rest of the repo, where webpack and ts-jest add the extension.
  {
    files: ['packages/tokens/**/*.ts'],
    rules: {
      'import/extensions': ['error', 'always', { ignorePackages: true }],
      // Node strips `import type` but keeps a plain import, and a type has no value to import: a type
      // imported without `type` passes the type check and then crashes in Node.
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },

  // Must stay last: turns off the rules that Prettier handles and runs Prettier as a rule. Scripts only:
  // lint-staged runs Prettier on CSS itself.
  ...scriptsOnly([prettier]),
];
