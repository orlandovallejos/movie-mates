# Notes for Claude: the desktop app

Claude Code reads this file when it works in `apps/desktop/`, on top of the [root CLAUDE.md](../../CLAUDE.md).
It holds only what is specific to the Electron app.

## Three processes, one boundary

- **Main** (`src/main/`): Node and Electron. It owns the TMDB token and makes every TMDB request
  ([ADR 2](../../docs/adr/0002-tmdb-calls-in-main-process.md)).
- **Preload** (`src/main/preload.js`): plain JavaScript, the only bridge. It exposes a typed `window.electron`
  object with one function per use, never a generic "send any channel" or "get env vars".
- **Renderer** (`src/renderer/`): React 18 in a sandboxed page. It holds no secrets and reads no env vars.

## Adding something the renderer can ask main for

Every step, in the same change:

1. The channel name in `src/constants/appEvents.cjs`, and its type in `appEvents.d.cts`.
2. The handler in `src/main/main.ts`, registered with `handle()` or `listen()`, never `ipcMain` directly:
   they reject messages from any frame that isn't the app page (such as the YouTube iframe).
3. Validate every argument from the renderer in main (as `requireId` does for ids) before it reaches a request path.
4. The entry in `preload.js`, its type in `TmdbApi` (`src/types/index.ts`), and the method in
   `src/api/Movies.ts`.

## Don't loosen security

- Keep `sandbox: true`, `contextIsolation: true` and `nodeIntegration: false`. Don't add `webSecurity: false`.
- Links open in the browser only through `isAllowedExternalUrl` (`src/main/security.ts`). A new host goes in
  `ALLOWED_EXTERNAL_HOSTS` with a line saying why.
- Never commit `.env`. New settings go in `.env.example` with a comment.

## Styling is moving

The app is moving from styled-components and Joy UI to Tailwind and design tokens
([ADR 5](../../docs/adr/0005-styling-and-design-tokens.md), issues #126 to #129). Until a screen is moved,
change its styles where they are now. Don't add new uses of Joy UI, Emotion, `polished` or Sass: they are being
removed. Follow the [design principles](../../docs/design/principles.md) for any visible change.

- A moved component uses token classes only ([the tokens' README](../../packages/tokens/README.md)), and
  moves completely: Tailwind's classes sit in a cascade layer, so any styled-components or `App.global.css`
  rule on the same element wins over them.
- Preflight is off until #129, so reset what the browser adds (a button's padding, border and background).
- `npm run lint` allows only token classes (#130). Every screen has moved, so no old class name is allowed
  any more (#128 removed the `legacyClasses` list).
- Combine classes with `cn()` from `src/renderer/lib/utils.ts`: the component's classes first, the caller's
  `className` last, so the caller's win. A component with variants (Button) defines them with
  `class-variance-authority` (`cva`). A new token whose name isn't a Tailwind default (`p-page`) goes in
  `cn()`'s list too; its test fails until it does.

- shadcn components are copied by hand: `npx shadcn add <name> --dry-run --view` in this folder prints the source.
  Don't let the CLI write or install: it would import `cn` from an npm package of that name instead of
  `lib/utils`, and add shadcn's own Button. Put it in `common/<Name>/index.tsx`, swap arbitrary values for
  token classes, and list what changed at the top of the file, as `common/Dialog` does.

## Where code goes

Logic that needs no Electron, DOM or React goes to [`packages/core`](../../packages/core/CLAUDE.md). Everything
else stays here.

## Run and test

- `npm start` from the root runs the app. It needs `apps/desktop/.env`, made from `.env.example`.
- `npm test -w @movie-mates/desktop`: Jest with jsdom and Testing Library, tests next to the code. Fake timers
  are on for every test, so advance them (`jest.advanceTimersByTime`) instead of waiting.
- `.erb/` is the build setup from electron-react-boilerplate (webpack configs and scripts). Change it only when
  the task is about the build, and say why in the PR.
