# Contributing to Movie Mates

Thanks for helping out. This document explains how work flows through this repository, so changes are
easy to follow and review. The plan and milestones are in [docs/ROADMAP.md](docs/ROADMAP.md).

## Development setup

Follow [Getting started in the README](README.md#getting-started): install the Node version from
`.nvmrc`, run `npm install`, and create `apps/desktop/.env` from `apps/desktop/.env.example`.

`npm install` also sets up the Git hooks (see [Commit messages](#commit-messages)). Run the app with
`npm start`. Before opening a PR, run what CI runs:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run build-storybook
npm run screenshots
npm run accessibility
```

The last two need a browser, once: `npx playwright install --only-shell chromium` (on Linux,
add `--with-deps`).

To run a check in one workspace only, add `-w` and the workspace name, for example
`npm test -w @movie-mates/core` or `npm run lint -w @movie-mates/desktop`.

### Where code goes

The repo is an npm workspaces monorepo (see the [layout in the README](README.md#repository-layout) and
[ADR 4](docs/adr/0004-monorepo-layout.md)):

- **`packages/core`:** types and pure logic that any client could use. It must not use browser, Node or
  Electron APIs, or React; its type check fails if it does. Its tests run in Node, next to the code.
- **The app (`apps/desktop`):** anything that touches Electron, `window.electron`, the DOM or React
  components.
- **`packages/tokens`:** the design tokens (colors, type, spacing, motion) and the `theme.css` generated
  from them. Change a value here, never in an app ([its README](packages/tokens/README.md)).
- **`packages/config`:** settings shared by every workspace (Prettier, TypeScript, ESLint). Change a rule
  there, not in an app.

If you're not sure, start in the app and move the code to `core` once a second client needs it.

## Workflow

```
Issue ──▶ Branch ──▶ Commits ──▶ Pull request ──▶ Review ──▶ Squash merge
```

1. **Start from an issue.** Every change has an issue with a milestone, labels and acceptance criteria. If
   there is none, open one first (use the issue forms).
2. **Branch** from an up-to-date `main`, named as described [below](#branch-names).
3. **Commit** in small steps with [Conventional Commits](#commit-messages).
4. **Open a pull request** that links the issue with `Closes #N`, sets the milestone and labels, says how
   it was tested, and has a short [Lesson](#what-well-learn-and-lessons). The
   [PR template](.github/pull_request_template.md) has the structure.
5. **Review.** Leave a review on the PR before merging. On this project there is one maintainer, and GitHub
   does not let authors approve their own PRs, so the convention is a **"Comment" review** on every PR.
   Claude writes it: the [`review-pr`](.claude/skills/review-pr/SKILL.md) skill checks the PR against this
   document, reads the code for bugs, and posts the review with a verdict and findings grouped Must fix,
   Should fix and Nit. It runs by itself when Claude opens a PR (a hook in
   [`.claude/settings.json`](.claude/settings.json) reminds it); for any other PR, such as Dependabot's, ask
   Claude for `/review-pr <number>`. The maintainer reads the review and decides. The skill can't edit files
   (those tools are taken away while it runs), and the only command it may run without asking that changes
   anything is posting a comment review; approving, pushing or merging would stop at a permission prompt.
6. **Squash merge.** The PR title becomes the commit message on `main`, so it must follow Conventional
   Commits too. The branch is deleted after merging.

`main` is protected: changes go through a pull request, history is linear, and the
required checks must pass. Nobody is exempt, including admins. Details and the exact settings are in
[docs/branch-protection.md](docs/branch-protection.md).

### What we'll learn, and lessons

Learning is the project's first goal (see the [roadmap](docs/ROADMAP.md)), so every change records its
reasoning, not just its diff:

- **Issues** ask one or two questions in **What we'll learn**, about the _why_. For example: "Why have a
  linter at all?" or "Why does its config sit at the repo root?"
- **Pull requests** answer them in a **Lesson** paragraph, written after the work is done, when you know the
  answer. Keep it short and in plain words, as you would explain it to someone new to the project. For the
  linter: one consistent style without arguing about it in reviews, and one config at the root that every
  workspace shares and can make stricter.

A lesson isn't a summary of the diff. If it only says what changed, ask "why this way, and not another?"

### Branch names

`<type>/<issue-number>-<short-slug>`, for example `fix/14-movieview-stale-series`.

`<type>` is one of the commit types below.

### Stacked pull requests

When a change depends on an unmerged one, base the second branch on the first and open its PR against the
first branch. Merge them in order. After a squash merge, rebase the next branch onto `main`
(`git rebase --onto origin/main <old-base-tip>`) before merging it.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/): `<type>: <description>`, optionally
with a scope, a body and footers.

| Type       | Use for                                                 |
| ---------- | ------------------------------------------------------- |
| `feat`     | A new feature                                           |
| `fix`      | A bug fix                                               |
| `docs`     | Documentation only                                      |
| `style`    | Formatting, no code change                              |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `test`     | Adding or fixing tests                                  |
| `chore`    | Tooling, config, housekeeping                           |
| `ci`       | CI configuration                                        |
| `build`    | Build system or dependencies                            |
| `perf`     | Performance improvement                                 |

Examples:

```
fix: refetch series when the route changes
feat(match): show a live match notification
docs: explain the .env setup
chore: bump axios to 1.x
```

Keep the description short and in the imperative mood ("add", not "added"). Explain the _why_ in the body,
with lines under 100 characters.

The rules are enforced locally by [commitlint](https://commitlint.js.org/) in a `commit-msg` hook, so a
message like `update stuff` is rejected. A `pre-commit` hook also lints the files you staged with
[lint-staged](https://github.com/okonet/lint-staged). Hooks are a fast first check, not a replacement for CI:
CI runs on every pull request and cannot be skipped.

If a commit fails with `npx: command not found`, your Git client doesn't load your shell setup (common
with nvm). Commit from a terminal, or make Node available to the client.

## Pull request expectations

- **Small and focused.** One issue per PR. Aim for roughly 300 to 500 changed lines, not counting lock files; a
  PR over about 600 lines is too hard to review, so split it. Related issues can share one PR when they fit that size.
- **Stack dependent changes.** If a change needs an unmerged one, base it on that branch. After the first is merged,
  GitHub moves the next PR to `main` and offers **Update branch**.
- **Linked issue.** `Closes #N` in the description.
- **Tested.** Say what you ran and what you saw. Add or update tests for behavior changes.
- **Screenshots** for any UI change.
- **Docs updated** where the change affects setup, scripts or behavior.
- **Honest.** If something is unfinished or unverified, say so in the description.

## Code style

- **Formatting and linting** are handled by Prettier and ESLint (Airbnb and TypeScript rules). Run
  `npm run lint`. Don't disable a rule to make a check pass without a comment explaining why.
- **TypeScript** is used throughout. Avoid `any`; type component props. In `.tsx` files, props go in order of
  name, with the functions (`onToggle`) after the rest: `npx eslint --fix <file>` sorts the type, and the
  function's parameters follow it by hand.
- **Styling** uses only the design tokens' Tailwind classes ([ADR 5](docs/adr/0005-styling-and-design-tokens.md)).
  `npm run lint` rejects a class the theme doesn't define, such as `bg-red-500` (the theme clears Tailwind's
  own colors), and arbitrary values such as `top-[13px]` or `bg-[#123456]`. If no class fits, add a token in
  [`packages/tokens`](packages/tokens/README.md). A value computed at runtime goes in a CSS variable set in
  `style` and is read with `bg-(--name)`; add the variable, with a comment, to `runtimeVariables` in
  `eslint.config.mjs`. An inline style holds only such runtime values: lint rejects a hex color, a color
  function such as `rgb()` or a `px` value in `style` and in the apps' CSS files, and a number in `style`.
  The rules live in `packages/config/eslint/tailwind.mjs`. ESLint's cache doesn't notice a changed theme, so
  after removing a token run `npx eslint . --no-cache` (CI always lints without a cache).
- **Comments** explain _why_, not _what_. Good names and small functions say what the code does. Comment
  non-obvious decisions, workarounds (with a link to the issue), and anything that would surprise a reader.
  Don't leave commented-out code.
- **Every function has a JSDoc comment**: what it does, each parameter, what it returns, and an `@example`
  with a call and the value it returns. In TypeScript the types stay in the signature and the comment
  explains them; in JavaScript (scripts, configs) the comment carries the types too (`@param {string} name`).
  The comment is the function's manual: someone using it shouldn't need to read its body. ESLint will
  check it ([#174](https://github.com/orlandovallejos/movie-mates/issues/174)).

  ```js
  /**
   * Turns a frame name into the part of a file name it gives.
   *
   * @param {string} text - Any text, such as "Check your email".
   * @returns {string} Lowercase words joined by hyphens, without accents.
   * @example
   * slugify('Añadir a la lista'); // 'anadir-a-la-lista'
   */
  ```

- **Stories** show a shared component in each of its main states, in
  [Storybook](https://storybook.js.org/) (`npm run storybook`; it doesn't need `.env`). They live next to the
  component as `index.stories.tsx`. A new shared component, or a new state of one, comes with its story. Check it
  in both themes and at the three sizes, from the toolbar.
- **Tests** live next to the code as `*.test.ts(x)`. Snapshots are for stable output only; review a snapshot
  diff before committing it.

### Screenshot tests

CI's `screenshots` job opens every story, in light and dark, and compares it with its picture in
`apps/desktop/screenshots/baselines`. One different pixel fails the job. New stories are found on their own, and
fail until they have a baseline.

**When it fails**, open the run, download the `screenshots-diff` artifact, unzip it and open
`report/index.html`: it shows expected, actual and difference side by side. If you didn't mean to change that,
fix the code. If you did, wait for the job to finish and update the baselines:

```bash
npm run screenshots:update
```

It downloads the pictures CI took of your last pushed commit, so it needs the [GitHub CLI](https://cli.github.com/),
signed in. Look at the changed PNGs, commit them, and push. The reviewer sees old and new in the PR's
**Files changed** tab.

**Baselines come only from CI.** macOS, Windows and Linux draw letters differently, so a picture taken on a Mac
never matches. On a Mac or Windows, `npm run screenshots` still opens every story and fails on a crash, but
doesn't compare. On Linux it does compare, and may find differences that CI's Ubuntu 22.04 doesn't: CI's answer is
the one that counts.

### Accessibility check

CI's `accessibility` job opens every story, in light and dark, and runs [axe](https://github.com/dequelabs/axe-core)
on it, with its rules for WCAG 2.2 AA. A failure names the element, what's wrong and a page that explains the rule.
It works the same on every system: `npm run accessibility`.

axe finds only part of the problems. It can't measure text over a gradient or an image, and it doesn't check that
the focus is visible. So still press Tab through a new component, and look at it in both themes.

## Architecture decisions

Record a decision as an Architecture Decision Record (ADR) when the choice is hard to reverse, affects several
parts of the app, or has real alternatives, such as a new framework, storage engine, protocol or security
boundary. Don't write one for routine changes, bug fixes or small dependency bumps.

Copy [`docs/adr/0000-template.md`](docs/adr/0000-template.md) to the next number, fill it in, and add it to the
[index](docs/adr/README.md), in the same PR as the change or an earlier one. See
[ADR 1](docs/adr/0001-record-architecture-decisions.md) for the full guidance.

## Review checklist

Use this when reviewing a PR, including your own.

- [ ] The PR does what the linked issue asks, and nothing unrelated
- [ ] Title and commits follow Conventional Commits
- [ ] CI is green for the [required checks](docs/branch-protection.md#rules)
- [ ] Tests were added or updated, and the PR says how it was tested
- [ ] No secrets, tokens or `.env` files are committed
- [ ] Docs are updated where needed
- [ ] UI changes include screenshots
- [ ] Any significant decision has an ADR
