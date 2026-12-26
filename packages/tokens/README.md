# @movie-mates/tokens

The design tokens: every color, font size, space, radius, shadow and duration that Movie Mates uses, in one
place, for every client. Changing a value here changes it everywhere (the M12 proof).
[ADR 5](../../docs/adr/0005-styling-and-design-tokens.md) explains why they're plain TypeScript in their own
package.

| File                                 | What it holds                                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| [`src/base.ts`](src/base.ts)         | Layer 1, **base values**: the palette, type scale, spacing step, radii, shadows, durations, easings |
| [`src/roles.ts`](src/roles.ts)       | Layer 2, **roles**: what each color is for, mapped once per theme; spacing roles                    |
| [`src/pairs.ts`](src/pairs.ts)       | The role pairs that sit on each other, with the contrast they need                                  |
| [`src/themeCss.ts`](src/themeCss.ts) | The generator: turns the tokens into `theme.css`                                                    |
| [`theme.css`](theme.css)             | **Generated**: what apps import. Don't edit it                                                      |

## Two layers

**Base values** say what a value is: `gray-950` is `#101010`. **Roles** say what it's for: `background` is
`gray-950` in the dark theme and `white` in the light one. Components only ever use roles (`bg-background`,
`text-muted-foreground`), never base values.

Why two layers instead of one list of colors:

- **Themes are just a second mapping.** Dark and light use the same role names with different base values,
  so a component written once works in both, and switching themes changes no component code.
- **A change has one place to go.** Making all muted text a bit lighter is one line in `roles.ts`, not a
  search for every gray.
- **The palette stays small.** Roles share base values (`border` and `sidebar-border` are the same gray), so
  there's no drift between near-identical colors, which is what the [audit](../../docs/design/audit.md) found
  (17 hex colors for two screens).

Role names follow [shadcn/ui](https://ui.shadcn.com/docs/theming)'s (`background`, `foreground`, `card`,
`muted-foreground`, `primary`, `ring`…), so the components we copy from it work without renaming. Movie Mates'
own roles (`liked`, `rating-low`, `overlay`…) sit next to them.

## Themes

Dark is the default; light is designed from the start ([decision 9](../../docs/product/requirements.md#6-decisions)).
The root element picks one with `data-theme="dark"` or `data-theme="light"`; with no attribute, it's dark.
The switch itself is SET-7, in M5 for desktop.

Both themes must map every role to a palette color. The type check fails if one is missing (`satisfies Theme`),
and so do the tests.

## The output: theme.css

`npm run tokens` (from the root or here) writes [`theme.css`](theme.css), the one file every client imports
([ADR 5](../../docs/adr/0005-styling-and-design-tokens.md)). An app's Tailwind entry imports it after
Tailwind (#126 does this for desktop):

```css
@import '@movie-mates/tokens/theme.css';
```

It has three parts:

- **The palette** as plain CSS variables (`--palette-gray-950`). They make no classes, so a component can't
  use a base color by mistake: `bg-palette-gray-950` doesn't exist.
- **Tailwind's `@theme`**: Tailwind turns each variable in it into classes. It first **clears Tailwind's own
  colors, fonts, font weights, text sizes, radii, shadows, easings and durations**, so `bg-red-500`,
  `text-white` and `font-bold` don't exist either. In their place are the token classes: `bg-card`,
  `text-muted-foreground`, `text-sm`, `font-semibold`, `rounded-md`, `shadow-md`, `ease-enter`,
  `duration-fast`, `p-page`, and `p-4` from the 4 px step. The roles in it are the default theme's.
- **One block per theme**, `[data-theme='dark']` and `[data-theme='light']`, which set the same role variables
  to other palette colors. Classes read the variables, so they follow the theme with no change.

Some Tailwind defaults are still there, because we haven't needed tokens for them yet: breakpoints,
line heights, letter spacing, blur, inset and drop shadows, text shadows and animations. Numeric classes
also still work outside the tokens (`z-50`, `delay-150`). The lint rule from #130 rejects `duration-200`,
so durations come from the motion tokens, and rejects arbitrary values such as `top-[13px]`
([CONTRIBUTING](../../CONTRIBUTING.md#code-style)). Since #240 it also rejects hex, `rgb()` and `px` values in
an app's inline styles and CSS files; this package's `theme.css` is where they're allowed.

**The file is committed**, so apps need no build step. A test builds the file again and compares it with the
committed one, so CI fails if someone changes a token and forgets `npm run tokens`. The generator runs with
plain `node` ([below](#typescript-that-node-runs)).

## Contrast is tested (THEME-2)

[`pairs.ts`](src/pairs.ts) lists every pair of roles drawn on each other, with the ratio
[A11Y-2](../../docs/product/non-functional.md) asks for: 4.5:1 for text, 3:1 for icons, control borders and
the focus ring. The tests measure each pair in both themes, so a token change that fails one fails CI, with a
message such as `muted-foreground on card is at least 4.5:1 (it is 4.07:1)`. The math is `contrastHelper` in
[`packages/core`](../core/src/contrast.ts), the same the app uses at runtime. Only the tests need it, so `core` is
a dev dependency here, and `core` never imports the tokens.

Every role must be in a pair, or in `uncheckedRoles` with a reason. A test fails for a role that is in neither.

Three things are deliberately left out:

- **`border`** and **`sidebar-border`** are decorative dividers, and WCAG doesn't ask decorative lines for contrast. Field and control
  borders use **`input`**, which is checked.
- **The window buttons** (`window-close`, `window-minimize`, `window-maximize`) copy macOS's own, which
  people know by color and position, and each has a label for screen readers. On white they are under 3:1
  (red 2.8:1, amber 1.8:1, green 2.0:1), as macOS's are. The M5 shell replaces them with the system's.
- **Poster tints** are computed at runtime, so the app checks them itself (A11Y-3). The `overlay` scrim is
  tested against the worst case, a white image showing through it.

### The focus ring

shadcn's components draw focus as a 3 px ring at half opacity (`ring-[3px] ring-ring/50`). At 50 % our `ring`
falls under 3:1 in both themes, so when we copy a component we change that to the opaque ring, 2 px, with
a gap (`ring-2 ring-ring ring-offset-2`, A11Y-4). The gap is also why the light theme's `ring` can be the
same blue as `primary`: the page color shows between a primary button and its ring.

## TypeScript that Node runs

The files here run in Node as they are: Node 24 strips the TypeScript types itself, so #125's generator
needs no build step and no extra tool. Three settings keep that safe:

- **Imports say `.ts`** (`./base.ts`), because Node finds a file by its full name. `allowImportingTsExtensions`
  lets TypeScript accept it, and an ESLint rule for this folder requires it (the rest of the repo forbids it).
- **Types are imported with `import type`.** Node drops those lines, but keeps a plain import, and a type has
  nothing to import at runtime. ESLint's `consistent-type-imports` catches it.
- **`erasableSyntaxOnly`** makes the type check reject what Node can't strip, such as `enum`.

## How to add a token

1. **Check for a role that already fits.** A new screen rarely needs a new color; it needs an existing role.
2. **A new role:** add its name to `colorRoles` in `roles.ts`, then map it in **both** themes. The type check
   tells you if one is missing. Then, in `pairs.ts`, add a pair for each role it's drawn on, with its ratio. If it
   needs no contrast, add it to `uncheckedRoles` with the reason.
3. **A new base value:** add it to `base.ts` only if no existing one is close. Name it by what it is
   (`blue-700`), not what it's for.
4. **Not a color?** Spacing is a 4 px grid (`p-4` is 16 px), so most spaces need no token. A space with a job,
   used in many places, becomes a spacing role (`page`, `gutter`).
5. Run `npm run tokens`, then `npm test -w @movie-mates/tokens`. For a role pair that fails, change the base
   value the role points at, not the test.

Rules: [`docs/design/principles.md`](../../docs/design/principles.md#6-tokens-only).

## From today's values

The [audit](../../docs/design/audit.md) measured what the desktop app uses today. Each value maps to a token
as below; **bold** ones change, and #127 and #128 list the visible changes when they move each screen.

**Colors**

| Today                                          | Token (dark theme)                               | Change                                                    |
| ---------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------- |
| `#101010` page background                      | `background` (`gray-950`)                        | Same                                                      |
| `#000` behind images                           | **`background`**                                 | `#000` → `#101010`, as the image covers it                |
| `#121212` info card                            | **`card`** (`gray-925`, `#181818`)               | A bit lighter, so the card shows against the page         |
| `#f5f5f5`, `#fff`, `white` text                | **`foreground`** (`gray-50`)                     | One white instead of three spellings                      |
| `#747474` year and rating                      | **`muted-foreground`** (`gray-400`, `#a3a3a3`)   | Lighter: 4.07:1 → 7.5:1, now passes                       |
| `#a7a7a7` (unused)                             | —                                                | Removed                                                   |
| `#068eff` → `#95d8ff` button gradient          | **`primary`** (`blue-400`, `#4da3ff`), solid     | No gradient (principle 1); dark text on it: 3.3:1 → 7.5:1 |
| `#a30110`, `#bec103`, `#099b21` rating         | **`rating-low`, `rating-medium`, `rating-high`** | Brighter, so the low arc passes 3:1 (was 2.3:1)           |
| `#99999940` rating track                       | **`muted`**                                      | Opaque                                                    |
| `#fff` fallback tint (×2)                      | **`poster-fallback`** (`gray-600`)               | Gray instead of white                                     |
| `rgba(255,255,255,0)`                          | Tailwind's `transparent`                         | Same                                                      |
| `red`, `green` debug leftovers                 | —                                                | Deleted in #127 and #128                                  |
| `#ff605c`, `#ffbd44`, `#00ca4e` window buttons | **`window-*`** (red, amber, green `400`)         | Same in both themes; the M5 shell replaces them           |

**Spacing:** whole steps of 4 px. Values on the grid stay (4, 8, 12, 16, 20, 24, 40, 80, 100); the others
move to the nearest step: **2 → 4, 5 → 4, 10 → 8 or 12, 14 → 16, 26 → 24, 30 → 32,
50 → 48**.

**Type:** 12, 14, 16 and 60 px are `xs`, `sm`, `base` and `4xl`. Headings get sizes from the scale instead of
the browser's defaults. The overview's **28 px line height** becomes `base`'s (24 px), picked in #128. The 22 and 40 px **icon sizes** aren't type: Lucide icons (#127) take a size class, `size-6`
(24 px) and `size-10` (40 px). **`bold` (700) → `semibold` (600)**, because 700 isn't loaded and the browser fakes it.
Line heights come with each size.

**Radii:** 4 → `sm`; **5 → `sm` (4)**; **7 → `md` (8)**; 16 → `lg`; **30 → `xl` (24)**; 50 % → `full`.

**Motion:** **0.5 s → `normal` (200 ms)**, with an easing (none was set).

**Font:** League Spartan, the successor of the "Spartan" the app loaded from Google Fonts. The desktop app
ships it with Fontsource since #238, as a variable font named `'League Spartan Variable'`, so that name
comes first.
