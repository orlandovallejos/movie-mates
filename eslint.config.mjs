// ESLint flat config for the whole repo. The shared presets live in packages/config; this file only
// says which presets apply to which files, and what is specific to this repo.
import path from 'node:path';
import { base, prettier, tests } from '@movie-mates/config/eslint/base';
import reactConfig from '@movie-mates/config/eslint/react';
import tailwind from '@movie-mates/config/eslint/tailwind';

export default [
  {
    ignores: [
      'node_modules/',
      '**/coverage/',
      'apps/desktop/release/app/dist/',
      'apps/desktop/release/build/',
      // ESLint 7 skipped dot-folders, so the build scripts were never linted. Kept that way.
      'apps/desktop/.erb/',
      '**/*.css.d.ts',
      '**/*.sass.d.ts',
      '**/*.scss.d.ts',
    ],
  },

  ...base,
  ...reactConfig,

  {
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

  // Only the design tokens' classes in the renderer (#130, ADR 5).
  ...tailwind({
    files: ['apps/desktop/src/renderer/**/*.{ts,tsx}'],
    entryPoint: path.join(
      import.meta.dirname,
      'apps/desktop/src/renderer/tailwind.global.css'
    ),
    // CSS variables that components set at runtime, which classes may read with `bg-(--name)`. Each one
    // says who sets it. Empty until #127 moves the poster tint (node-vibrant).
    runtimeVariables: [],
    // Class names that the old styled-components rules target (`.title`, `.item`…). They aren't
    // Tailwind's, so the rule would reject them. Each group goes when its screen moves, so this list
    // shows what's left of the migration, and #129 deletes it once it's empty.
    legacyClasses: [
      // #127: Home and the shared components (AppBar, Icon, PosterItem)
      'info',
      'title',
      'btn-wrapper',
      'btn-trailer',
      'button-wrapper',
      'icon',
      'close',
      'minimize',
      'maximize',
      'item',
      'title-wrapper',
      'title-extra-wrapper',
      'extra-item',
      'text',
      // #128: MovieView (also uses `item` and `title`)
      'left-content',
      'right-content',
      'additional-info',
      'poster',
      'description-wrapper',
      'tagline',
      'extra-info',
      'release-date',
      'icons-section',
      'vote-wrapper',
      'subtitle',
      'overview',
    ],
  }),

  // Scripts outside the workspaces, the tokens' generator, and Claude's tools (claude-tools/README.md)
  // run in Node or in headless Chromium, so the browser support list doesn't apply, and they report
  // progress on the console.
  {
    files: [
      'scripts/**/*.{js,mjs}',
      'packages/tokens/scripts/**/*.ts',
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

  // Must stay last: turns off the rules that Prettier handles and runs Prettier as a rule.
  prettier,
];
