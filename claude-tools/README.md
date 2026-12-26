# Claude tools

Programs that Claude (the AI assistant this project works with, through Claude Code) runs and maintains to
do part of the work. **They aren't for people to run or edit by hand.** Their output is reviewed like any
other change; the tools themselves are kept here so the work can be repeated, checked and continued in any
session.

## Rules

- **Don't edit these files by hand.** To change what a tool does, ask Claude. It changes the code, runs it,
  and opens a pull request like any other change.
- **Read them freely.** Every function has a JSDoc comment with an `@example`
  ([CONTRIBUTING.md](../CONTRIBUTING.md#code-style)), and every file starts with a line pointing here.
- **A tool never overwrites work a person did.** If its output was changed by hand, it stops and says so.
  From then on, the hand-edited file is the one that counts.
- **They follow the repo's rules:** ESLint and Prettier run on them, and new dependencies go through review.
- **What people run lives elsewhere.** Tools meant for people, such as the PNG export in
  [`scripts/wireframes`](../scripts/wireframes), stay in `scripts/`.

## Tools

| Tool                             | What it does                                                          | Its output                                                                  |
| -------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [`wireframes/`](wireframes/)     | Draws the first drafts of the wireframes from code (#155, #175)       | `docs/design/wireframes/*.excalidraw`, the kit                              |
| [`pr-review/`](pr-review/)       | Tells Claude to review each pull request it opens (#187)              | A note to Claude, nothing written to disk                                   |
| [`traceability/`](traceability/) | Checks that every story has a frame and every frame a story (#161)    | A report on the screen, nothing written to disk                             |
| [`screenshots/`](screenshots/)   | Screenshots a built desktop app, to compare before and after (#215)   | JPGs, a PNG, and the console, fonts and hosts as text, in a folder you name |
| [`stories/`](stories/)           | Opens every Storybook story, to find crashes and compare looks (#131) | A PNG per story and theme, in a folder you name                             |
| [`trailer/`](trailer/)           | Checks that a trailer plays in the packaged macOS app (#235)          | A report on the screen, and two JPGs in a folder you name                   |

### wireframes

Claude makes the first draft of each wireframe file from code, so frames share exact sizes, the same kit
pieces and the real text measured with Excalidraw's fonts. A person then adjusts the drawings in
excalidraw.com or VS Code, and the [export script](../docs/design/wireframes/README.md#export-the-pngs)
turns them into the PNGs that get reviewed.

```bash
node claude-tools/wireframes/run.mjs
```

- It drafts `shell.excalidraw`, `states.excalidraw`, `auth.excalidraw`, `browse.excalidraw`,
  `likes-and-lists.excalidraw`, `matching.excalidraw`, `profile-and-settings.excalidraw`, `kit.excalidrawlib` and `kit.excalidraw`. Name files to draft only those: `node claude-tools/wireframes/run.mjs states.excalidraw`.
- `--out <folder>` writes the drafts somewhere else instead, to compare them with the files in the repo.
- It uses the packages installed for the export script (`npm --prefix scripts/wireframes ci`), so both use
  the same Excalidraw version.
- **Hand edits are safe.** [`drafted.json`](wireframes/drafted.json) keeps a fingerprint (a SHA-256 hash)
  of each file as it was last drafted. If a file no longer matches (someone saved it in Excalidraw), the
  run stops, names the file and writes nothing. Claude then edits that file directly, or drafts only the
  others by naming them.
- `kit.excalidraw` is laid out from the drafted kit. If `kit.excalidrawlib` was changed by hand, the sheet
  is updated by hand too.

| File                    | What it holds                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `run.mjs`               | The command: bundles the drawing code, runs it in headless Chromium, writes files                     |
| `main.js`               | Runs in the browser: loads Excalidraw's fonts, then builds every file                                 |
| `lib.js`                | The palette, text measuring, and `Doc`, which collects Excalidraw elements                            |
| `ui.js`                 | Icons and components: buttons, posters, grids, sidebar, tab bar, keyboard, …                          |
| `frames.js`             | Frames on the canvas, and the desktop and phone app layouts                                           |
| `shell.js`, `states.js` | The frames of `shell.excalidraw` and `states.excalidraw`                                              |
| `auth.js`               | The frames of `auth.excalidraw`: sign-in, onboarding and arriving from an invite                      |
| `browse.js`             | The frames of `browse.excalidraw`: Home, Search, the title and person pages                           |
| `likes.js`              | The frames of `likes-and-lists.excalidraw`: the heart, Likes, adding to lists                         |
| `lists.js`              | The rest of `likes-and-lists.excalidraw`: Your lists, one list, an empty list                         |
| `connections.js`        | The frames of `matching.excalidraw`: Connections, muting and ending, invites                          |
| `matches.js`            | More of `matching.excalidraw`: Matches and a shared list, with its states                             |
| `pick.js`               | More of `matching.excalidraw`: Pick one for us, and the match celebration                             |
| `notifications.js`      | The rest of `matching.excalidraw`: the notification list, and where they arrive                       |
| `profile.js`            | The frames of `profile-and-settings.excalidraw`: your profile and every setting                       |
| `account.js`            | The rest of `profile-and-settings.excalidraw`: delete your account, your data, and every confirmation |
| `settings.js`           | The pieces settings screens share: a row and its switch, a section, a screen's start                  |
| `flow.js`               | Flowcharts in the same style: boxes, diamonds for questions, labeled arrows                           |
| `kit.js`, `sheet.js`    | The kit library, and the sheet that shows it as one frame                                             |
| `drafted.json`          | The fingerprints, written by `run.mjs`                                                                |

### pr-review

After Claude opens a pull request, it reviews it with the
[`review-pr` skill](../.claude/skills/review-pr/SKILL.md), which posts the PR's "Comment" review
([CONTRIBUTING.md](../CONTRIBUTING.md#workflow)). This tool makes sure that step isn't forgotten.

It's a Claude Code [hook](https://code.claude.com/docs/en/hooks), registered in
[`.claude/settings.json`](../.claude/settings.json). After each Bash command Claude runs, Claude Code passes
the command and its output to the script as JSON. If the command was `gh pr create` and it printed the new
PR's URL, the script prints a note that Claude Code adds to Claude's context: run `review-pr` on that PR
now. For any other command, or a `gh pr create` that failed, it prints nothing.

The hook runs after every Bash command and the script decides, rather than a filter in the settings,
because a settings filter may not match a combined command such as `git push && gh pr create`.

A hook can't start a skill itself, only tell Claude to, so CLAUDE.md asks for the same step. The hook makes
it reliable; the CLAUDE.md line covers a PR opened some other way.

| File                  | What it holds                                                            |
| --------------------- | ------------------------------------------------------------------------ |
| `after-pr-create.mjs` | The hook: finds the PR's URL in the command's output and writes the note |

### traceability

Traceability means following one requirement through every step: the story says what a person needs, a
frame shows the screen for it, the components build that screen, and an issue builds the components. When a
link in that chain is missing, a story is forgotten, or a screen is designed that nobody asked for. This
tool checks the first links of the chain, from the docs alone.

```bash
node claude-tools/traceability/check.mjs
```

- It reads the stories in `docs/product/features/`, the requirement IDs in `docs/product/non-functional.md`,
  the frames in `docs/design/wireframes/frames.md` and the rows of `docs/design/components.md`.
- It lists first-version stories with no frame, stories with a frame but no "Wireframes:" line, stories
  marked `Wireframes: none` that a frame cites anyway, links to PNGs that don't exist, frames with no story,
  and IDs that are neither a story nor a requirement.
- A story with no screen of its own (one about what happens in the background, say) says so with a line
  `Wireframes: none`, followed by why, and counts as covered.
- A frame counts when it cites a story or a requirement (a loading state can cite PERF-1, say). The kit's
  frames show components, not screens, so they need neither.
- It exits with 1 when anything is listed, so it can run in CI once everything lines up. `--json` prints the
  same findings for another tool.

| File             | What it holds                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `check.mjs`      | Reads the docs, compares them, and prints what doesn't line up                               |
| `check.test.mjs` | Tests for it, with Node's own runner: `node --test claude-tools/traceability/check.test.mjs` |

### screenshots

ADR 5 moves the desktop app to Tailwind one PR at a time (#126 to #129), and each PR compares the app with
the [audit's "before" screenshots](../docs/design/audit.md#screenshots-before). This tool takes the same
screens every time. It runs a built app in Electron, in a 1280 × 800 window like the audit, through
Playwright.

```bash
npm run build
node claude-tools/screenshots/run.mjs --out <folder>
node claude-tools/screenshots/run.mjs --out <folder> --main <another build's main.js>
```

- It writes `home.jpg`, `posters.jpg` (Home scrolled to its first row of posters, with their titles,
  ratings and years), `movieview.jpg` (the first title on Home), `focus.png` (the back button reached
  with Tab, so its focus ring shows), `trailer.jpg`, `console.txt` (the page's console warnings and
  errors), `fonts.txt` (each font the page loaded: family, weight, style) and `hosts.txt` (each host the
  page loaded a file from, `file:` being the app itself; not what the trailer's frame loads inside it).
- `trailer.jpg` is a trailer open in its dialog: the first title's, or else the next title's on Home that
  has one, up to the 10th. The run says which title. Skipped when none of them has a trailer.
- A font that fails to load falls back to the next one without an error, and a request that didn't
  happen leaves nothing in the console. `fonts.txt` and `hosts.txt` show both (#242).
- Before `home.jpg` and `posters.jpg` it moves the mouse to the window's top edge, so a poster under the
  real pointer doesn't glow. Later shots have the mouse where it clicked the first poster. Don't move the
  real mouse over the window during a run: the app would see it.
- **Compare with a fresh "before".** The trending titles change every day, so the audit's screenshots never
  show today's posters. Build `main` in another worktree and pass its `release/app/dist/main/main.js` to
  `--main`: both runs then show the same titles (Home's hero still picks one at random).
- It needs `apps/desktop/.env` (the TMDB token), because it starts the app from `apps/desktop`;
  Playwright from the wireframe export (`npm --prefix scripts/wireframes ci`); and Electron's binary, which
  an install with `ELECTRON_SKIP_BINARY_DOWNLOAD=1` leaves out (`node node_modules/electron/install.js`
  gets it). It says which one is missing.
- It stops if the window can't be 1280 × 800 (macOS keeps a window inside a smaller screen).
- The screenshots are for the PR, not the repo: attach them to the PR instead of committing them.

`samples.mjs` takes them with made-up titles instead, when a change needs a light or a dark poster, or a
"before" and an "after" that match pixel by pixel (#236, #231). It opens the built page in headless Chromium, so it
needs neither the TMDB token nor Electron, but it doesn't test the main process: `run.mjs` does.

```bash
npm run build
node claude-tools/screenshots/samples.mjs --out <folder>
node claude-tools/screenshots/samples.mjs --out <folder> --renderer <another build's dist/renderer> --theme light
```

- It writes `home.png` (the whole page) and `movieview-light.png`, `-dark`, `-mid` and `-gray`, by the poster's
  color, and prints the tint and the text color each header drew. The backdrop goes from black to white.
- `--theme` is `dark` (the default) or `light`; `--browser <path>` uses another Chromium, as in
  [stories](#stories).

| File               | What it holds                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `samples.mjs`      | Opens the built page with made-up titles, one per poster color, and screenshots them        |
| `run.mjs`          | Starts the app, walks Home → posters → MovieView → Tab → a trailer, writes the files        |
| `run.test.mjs`     | Tests for its options and text helpers: `node --test claude-tools/screenshots/run.test.mjs` |
| `samples.test.mjs` | Tests for its pictures: `node --test claude-tools/screenshots/samples.test.mjs`             |

### stories

`npm run build-storybook` fails when a story doesn't compile, but not when it crashes on screen. This tool
opens every story of the built Storybook in headless Chromium, in the dark and the light theme, saves a
picture of each and lists the ones that crashed. Claude looks at the pictures instead of clicking through the
stories, and compares two runs to see what a change did to a component.

```bash
npm run build-storybook
node claude-tools/stories/run.mjs --out <folder>
node claude-tools/stories/run.mjs --out <folder> --only common-button
node claude-tools/stories/run.mjs --out <folder> --only likes--phone --size 390x844
```

- It ends with an error when a story crashes, also in its `play` function.
- It needs Playwright and its browser from the wireframe export (`npm --prefix scripts/wireframes ci`, then
  `npm --prefix scripts/wireframes run setup`). `--browser <path>` uses another Chromium instead.
- It isn't the screenshot test (`npm run screenshots`, #134). That one runs in CI and compares each story with
  its baseline from Linux. This one writes the pictures to any folder, on any system, so Claude can look at them
  and compare two branches on a Mac, where the baselines never match.

| File           | What it holds                                                                |
| -------------- | ---------------------------------------------------------------------------- |
| `run.mjs`      | Lists the stories, opens four at a time, writes the pictures and the crashes |
| `run.test.mjs` | Tests for its text helpers: `node --test claude-tools/stories/run.test.mjs`  |

### trailer

A trailer can play in `npm start` and fail in the packaged app, because one page comes from
`http://localhost` and the other from a file (#235). This tool starts the packaged macOS app, opens the first
of Home's titles that has a trailer, presses play, and checks that the video moves.

```bash
npm run package
node claude-tools/trailer/check.mjs --app <path to Movie Mates.app> --out <folder>
```

- It prints the title, the `Referer` of each request for the player's page as it was really sent, the player's
  error if it shows one, and how many seconds played. It ends with an error when nothing played.
- It writes `trailer.jpg` (before pressing play) and, when there is no error, `playing.jpg`.
- It uses a throwaway profile, so it doesn't touch the installed app's data.
- It needs `apps/desktop/.env` and Playwright from the wireframe export, like [screenshots](#screenshots).

| File             | What it holds                                                                 |
| ---------------- | ----------------------------------------------------------------------------- |
| `check.mjs`      | Starts the app, opens a trailer, plays it, reports                            |
| `check.test.mjs` | Tests for its text helpers: `node --test claude-tools/trailer/check.test.mjs` |
