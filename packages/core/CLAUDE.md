# Notes for Claude: packages/core

Claude Code reads this file when it works in `packages/core/`, on top of the [root CLAUDE.md](../../CLAUDE.md).

`@movie-mates/core` holds the types and pure logic that every client (desktop now, web and mobile later) and the
backend share ([ADR 4](../../docs/adr/0004-monorepo-layout.md)).

## What may go here

- **Pure TypeScript only.** No browser, Node or Electron APIs, no React, no network calls, and no reading files
  or env vars. `tsconfig.json` loads no DOM lib and no `@types`, so the type check fails if code uses them. Don't
  add a lib or a `types` entry to make it pass: move the code to the app instead.
- **No runtime dependencies** unless the PR explains why every client needs it.
- **Not the design tokens:** they get their own package, `packages/tokens`
  ([ADR 5](../../docs/adr/0005-styling-and-design-tokens.md)).
- When unsure, start in the app and move the code here once a second client needs it.

## How it's shaped

- One module per topic (`date.ts`, `image.ts`, `math.ts`, `tmdbTransforms.ts`), each with a default export, and
  shared types in `types.ts`.
- Everything public is exported from `src/index.ts`. Add new modules and types there.
- No build step: apps import the TypeScript source directly (`"main": "src/index.ts"`).

## Tests

- `npm test -w @movie-mates/core`: Jest in Node, `*.test.ts` next to each module.
- The tests type-check with `tsconfig.test.json`, which adds only Jest's types. The workspace's `typecheck`
  script checks both.
- Run each JSDoc `@example` to check the value it shows.
