// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Takes the screenshots that each styling PR compares with the audit's "before" ones (ADR 5's migration
// path, docs/design/audit.md#screenshots-before): Home, its first row of posters, the first title's
// MovieView, the back button with keyboard focus, and that title's trailer when it has one. It runs a
// built desktop app in Electron, in a 1280 × 800 window like the audit, and writes the page's console
// warnings and errors to console.txt.
//
//   npm run build                                          build the app first
//   node claude-tools/screenshots/run.mjs --out <folder>   write home.jpg, posters.jpg, movieview.jpg,
//                                                          focus.png, trailer.jpg and console.txt there
//   node claude-tools/screenshots/run.mjs --out <folder> --main <path to main.js>
//                                                          run another build, such as main's, to compare
//
// It needs apps/desktop/.env (the TMDB token): the app is started from apps/desktop, where dotenv looks.
// Playwright comes from the wireframe export script's folder: npm --prefix scripts/wireframes ci
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, '../..');
const DESKTOP = path.join(repo, 'apps/desktop');
const DEFAULT_MAIN = path.join(DESKTOP, 'release/app/dist/main/main.js');
const requireFromRepo = createRequire(path.join(repo, 'package.json'));
const requireFromPackages = createRequire(
  path.join(repo, 'scripts/wireframes/package.json')
);

const WIDTH = 1280;
const HEIGHT = 800;

/**
 * Reads the value that follows a flag on the command line.
 *
 * @param {string[]} args - The arguments after the script's name.
 * @param {string} flag - The flag, such as '--out'.
 * @returns {string | undefined} Its value, or `undefined` when the flag isn't there. Throws when the
 *   flag has no value after it.
 * @example
 * flagValue(['--out', 'shots'], '--out'); // → 'shots'
 * flagValue(['--out', 'shots'], '--main'); // → undefined
 */
export function flagValue(args, flag) {
  const i = args.indexOf(flag);
  if (i < 0) return undefined;
  const value = args[i + 1];
  if (!value || value.startsWith('--')) {
    throw new Error(`${flag} needs a value`);
  }
  return value;
}

/**
 * Reads the command line options.
 *
 * @param {string[]} args - The arguments after the script's name.
 * @returns {{ out: string, main: string }} The folder to write to, and the built main process to run.
 * @example
 * parseArgs(['--out', 'shots']);
 * // → { out: '/…/shots', main: '/…/apps/desktop/release/app/dist/main/main.js' }
 */
export function parseArgs(args) {
  const out = flagValue(args, '--out');
  if (!out) {
    throw new Error('Say where to write the screenshots: --out <folder>');
  }
  return {
    out: path.resolve(out),
    main: path.resolve(flagValue(args, '--main') ?? DEFAULT_MAIN),
  };
}

/**
 * Finds the Electron binary. The repo is often installed with ELECTRON_SKIP_BINARY_DOWNLOAD=1 (for the
 * commit hooks), and then the binary isn't there.
 *
 * @returns {string} The binary's path. Throws, saying how to get it, when it isn't installed.
 * @example
 * electronBinary(); // → '/…/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron'
 */
function electronBinary() {
  try {
    return requireFromRepo('electron');
  } catch {
    throw new Error(
      "Electron's binary isn't installed (ELECTRON_SKIP_BINARY_DOWNLOAD=1?). Get it with: node node_modules/electron/install.js"
    );
  }
}

/**
 * Waits until every image on the page has loaded (or failed), so posters aren't caught half drawn.
 * CSS background images (the backdrops) aren't in `document.images`, so it also waits a moment.
 *
 * @param {import('playwright').Page} page - The app's window.
 * @returns {Promise<void>} Resolves when no image is still loading.
 * @example
 * await imagesLoaded(page); // → undefined, once the posters are drawn
 */
async function imagesLoaded(page) {
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete)
  );
  // Let the backdrops, transitions and the poster tints settle.
  await page.waitForTimeout(1500);
}

/**
 * Scrolls every scrolled element back to the top. Clicking a poster scrolls it into view, and the
 * router keeps that position on the next screen.
 *
 * @param {import('playwright').Page} page - The app's window.
 * @returns {Promise<void>} Resolves once everything is at the top.
 * @example
 * await scrollToTop(page); // → undefined
 */
async function scrollToTop(page) {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll('*').forEach((element) => {
      if (element.scrollTop) element.scrollTop = 0;
    });
  });
}

/**
 * Scrolls Home so its first row of posters, with their titles, ratings and years, is in the middle of
 * the window. Home's first screen shows only the hero and the tops of the posters.
 *
 * @param {import('playwright').Page} page - The app's window, on Home.
 * @returns {Promise<void>} Resolves half a second after the scroll, so the app bar's blur has settled.
 * @example
 * await scrollToPosters(page); // → undefined
 */
async function scrollToPosters(page) {
  await page
    .locator('a[href^="/movie/"]')
    .first()
    .evaluate((link) =>
      // The link wraps the image; its parent also holds the title, rating and year.
      link.parentElement.scrollIntoView({ block: 'center' })
    );
  await page.waitForTimeout(500);
}

/**
 * Presses Tab until the control with the given `aria-label` has focus, the way a keyboard user reaches
 * it, so `:focus-visible` styles show.
 *
 * @param {import('playwright').Page} page - The app's window.
 * @param {string} label - The control's `aria-label`, such as 'Go back'.
 * @returns {Promise<boolean>} Whether it got there within 30 presses.
 * @example
 * await tabTo(page, 'Go back'); // → true
 */
async function tabTo(page, label) {
  // One press at a time: each one moves focus from where the last one left it.
  /* eslint-disable no-await-in-loop */
  for (let i = 0; i < 30; i += 1) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(
      () => document.activeElement?.getAttribute('aria-label') ?? ''
    );
    if (focused === label) return true;
  }
  /* eslint-enable no-await-in-loop */
  return false;
}

/**
 * Captures the window into a file.
 *
 * @param {import('playwright').Page} page - The app's window.
 * @param {string} target - The file to write; a `.jpg` is saved at quality 85.
 * @param {{ clip?: { x: number, y: number, width: number, height: number } }} [options] - A part of
 *   the window to capture instead of all of it.
 * @returns {Promise<string>} The file it wrote.
 * @example
 * await capture(page, '/tmp/shots/home.jpg'); // → '/tmp/shots/home.jpg'
 */
async function capture(page, target, options = {}) {
  await page.screenshot({
    path: target,
    // Keep 1280 × 800 on a Retina screen, instead of 2560 × 1600.
    scale: 'css',
    ...(target.endsWith('.jpg') ? { quality: 85 } : {}),
    ...options,
  });
  return target;
}

/**
 * Runs the app and writes the screenshots.
 *
 * @param {{ out: string, main: string }} options - From `parseArgs`.
 * @returns {Promise<string[]>} The files it wrote.
 * @example
 * await takeScreenshots({ out: '/tmp/shots', main: '/…/main.js' });
 * // → ['/tmp/shots/home.jpg', '/tmp/shots/posters.jpg', '/tmp/shots/movieview.jpg', '/tmp/shots/focus.png', '/tmp/shots/trailer.jpg', '/tmp/shots/console.txt']
 */
export async function takeScreenshots({ out, main }) {
  if (!fs.existsSync(main)) {
    throw new Error(`No build at ${main}. Run npm run build first.`);
  }
  if (!fs.existsSync(path.join(DESKTOP, '.env'))) {
    throw new Error(
      'apps/desktop/.env is missing: the app needs its TMDB token (see .env.example).'
    );
  }
  // Loaded here, so the option helpers can be tested without Playwright installed.
  const { _electron: electron } = requireFromPackages('playwright');
  fs.mkdirSync(out, { recursive: true });
  const app = await electron.launch({
    executablePath: electronBinary(),
    args: [main],
    cwd: DESKTOP,
    env: { ...process.env, NODE_ENV: 'production' },
  });
  const written = [];
  try {
    const page = await app.firstWindow();
    await app.evaluate(
      ({ BrowserWindow }, size) =>
        BrowserWindow.getAllWindows()[0].setContentSize(
          size.width,
          size.height
        ),
      { width: WIDTH, height: HEIGHT }
    );
    // macOS keeps a window inside the screen, so a small display can shrink it.
    const size = await page.evaluate(() => [
      window.innerWidth,
      window.innerHeight,
    ]);
    if (size[0] !== WIDTH || size[1] !== HEIGHT) {
      throw new Error(
        `The window is ${size.join(' × ')}, not ${WIDTH} × ${HEIGHT}: is the screen too small?`
      );
    }

    await page.waitForSelector('a[href^="/movie/"] img', { timeout: 30000 });
    // Park the mouse on the window's top edge: the real pointer may sit over a poster, and its hover
    // glow would differ from run to run.
    await page.mouse.move(WIDTH / 2, 1);
    await imagesLoaded(page);
    written.push(await capture(page, path.join(out, 'home.jpg')));

    await scrollToPosters(page);
    written.push(await capture(page, path.join(out, 'posters.jpg')));
    await scrollToTop(page);

    await page.click('a[href^="/movie/"]');
    await page.waitForFunction(
      () => !document.querySelector('a[href^="/movie/"] img')
    );
    await scrollToTop(page);
    await imagesLoaded(page);
    written.push(await capture(page, path.join(out, 'movieview.jpg')));

    // The back button and its focus ring, cropped. Builds before #126 have no name on the button,
    // so there is nothing to tab to.
    if (await tabTo(page, 'Go back')) {
      written.push(
        await capture(page, path.join(out, 'focus.png'), {
          clip: { x: 0, y: 0, width: 200, height: 120 },
        })
      );
    } else {
      console.log(
        'No "Go back" button to focus in this build; skipped focus.png'
      );
    }

    // The trailer, open over MovieView, when the title has one (Joy's modal before #128, the Dialog
    // after). The player loads its own page inside the frame, so give it a moment.
    const playTrailer = page.getByText('Play trailer', { exact: true });
    if (await playTrailer.count()) {
      await playTrailer.click();
      // By its address: the frame's title differs between builds.
      await page.waitForSelector('iframe[src*="youtube"]', {
        timeout: 10000,
      });
      await page.waitForTimeout(2000);
      written.push(await capture(page, path.join(out, 'trailer.jpg')));
      await page.keyboard.press('Escape');
    } else {
      console.log('No "Play trailer" on this title; skipped trailer.jpg');
    }

    // Every message since the page opened, the first render included.
    const messages = (await page.consoleMessages({ filter: 'all' }))
      .filter((message) => ['warning', 'error'].includes(message.type()))
      .map((message) => `${message.type()}: ${message.text()}`);
    const log = path.join(out, 'console.txt');
    fs.writeFileSync(log, messages.length ? `${messages.join('\n')}\n` : '');
    written.push(log);
    console.log(`${messages.length} console warnings or errors`);
  } finally {
    await app.close();
  }
  return written;
}

/**
 * Tells whether this file was started as a program rather than imported. Both paths are resolved
 * first, so a symlink in the project's path doesn't make the check fail.
 *
 * @returns {boolean} `true` when Node started this file directly.
 * @example
 * isMain(); // → true under `node claude-tools/screenshots/run.mjs`, false when imported
 */
function isMain() {
  if (!process.argv[1]) return false;
  try {
    return (
      fs.realpathSync(process.argv[1]) ===
      fs.realpathSync(fileURLToPath(import.meta.url))
    );
  } catch {
    return false;
  }
}

if (isMain()) {
  const files = await takeScreenshots(parseArgs(process.argv.slice(2)));
  files.forEach((file) => console.log(`Wrote ${file}`));
}
