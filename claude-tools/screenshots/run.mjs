// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Takes the screenshots that each styling PR compares with the audit's "before" ones (ADR 5's migration
// path, docs/design/audit.md#screenshots-before): Home, the first title's MovieView, and the back button
// with keyboard focus. It runs a built desktop app in Electron, in a 1280 × 800 window like the audit,
// and writes the page's console warnings and errors to console.txt.
//
//   npm run build                                          build the app first
//   node claude-tools/screenshots/run.mjs --out <folder>   write home.jpg, movieview.jpg, focus.png and
//                                                          console.txt there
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
const requireFromRepo = createRequire(path.join(repo, 'package.json'));
const requireFromPackages = createRequire(
  path.join(repo, 'scripts/wireframes/package.json')
);
const { _electron: electron } = requireFromPackages('playwright');

const WIDTH = 1280;
const HEIGHT = 800;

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
  const value = (flag) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const out = value('--out');
  if (!out) {
    throw new Error('Say where to write the screenshots: --out <folder>');
  }
  return {
    out: path.resolve(out),
    main: path.resolve(
      value('--main') ?? path.join(DESKTOP, 'release/app/dist/main/main.js')
    ),
  };
}

/**
 * Waits until every image on the page has loaded (or failed), so posters aren't caught half drawn.
 *
 * @param {import('playwright').Page} page - The app's window.
 * @returns {Promise<void>} Resolves when no image is still loading.
 * @example
 * await imagesLoaded(page);
 */
async function imagesLoaded(page) {
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete)
  );
  // Let transitions and the poster tints settle.
  await page.waitForTimeout(1500);
}

/**
 * Presses Tab until a control with the given name has focus, the way a keyboard user reaches it, so
 * `:focus-visible` styles show.
 *
 * @param {import('playwright').Page} page - The app's window.
 * @param {string} name - The control's accessible name, such as 'Go back'.
 * @returns {Promise<boolean>} Whether it got there within 30 presses.
 * @example
 * await tabTo(page, 'Go back'); // → true
 */
async function tabTo(page, name) {
  // One press at a time: each one moves focus from where the last one left it.
  /* eslint-disable no-await-in-loop */
  for (let i = 0; i < 30; i += 1) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(
      () => document.activeElement?.getAttribute('aria-label') ?? ''
    );
    if (focused === name) return true;
  }
  /* eslint-enable no-await-in-loop */
  return false;
}

/**
 * Runs the app and writes the screenshots.
 *
 * @param {{ out: string, main: string }} options - From `parseArgs`.
 * @returns {Promise<string[]>} The files it wrote.
 * @example
 * await takeScreenshots({ out: '/tmp/shots', main: '/…/main.js' });
 * // → ['/tmp/shots/home.jpg', '/tmp/shots/movieview.jpg', '/tmp/shots/focus.png', '/tmp/shots/console.txt']
 */
export async function takeScreenshots({ out, main }) {
  if (!fs.existsSync(main)) {
    throw new Error(`No build at ${main}. Run npm run build first.`);
  }
  fs.mkdirSync(out, { recursive: true });
  const app = await electron.launch({
    executablePath: requireFromRepo('electron'),
    args: [main],
    cwd: DESKTOP,
    env: { ...process.env, NODE_ENV: 'production' },
  });
  const written = [];
  const messages = [];
  try {
    const page = await app.firstWindow();
    page.on('console', (message) => {
      if (['warning', 'error'].includes(message.type())) {
        messages.push(`${message.type()}: ${message.text()}`);
      }
    });
    await app.evaluate(
      ({ BrowserWindow }, size) =>
        BrowserWindow.getAllWindows()[0].setContentSize(
          size.width,
          size.height
        ),
      { width: WIDTH, height: HEIGHT }
    );
    const shot = async (file, options = {}) => {
      const target = path.join(out, file);
      await page.screenshot({ path: target, scale: 'css', ...options });
      written.push(target);
    };

    await page.waitForSelector('a[href^="/movie/"] img', { timeout: 30000 });
    await imagesLoaded(page);
    await shot('home.jpg', { quality: 85 });

    await page.click('a[href^="/movie/"]');
    await page.waitForFunction(
      () => !document.querySelector('a[href^="/movie/"] img')
    );
    await imagesLoaded(page);
    await shot('movieview.jpg', { quality: 85 });

    // The back button and its focus ring, cropped and full size. Builds before #126 have no name on
    // the button, so there is nothing to tab to.
    if (await tabTo(page, 'Go back')) {
      await shot('focus.png', {
        clip: { x: 0, y: 0, width: 200, height: 120 },
      });
    } else {
      console.log(
        'No "Go back" button to focus in this build; skipped focus.png'
      );
    }
  } finally {
    await app.close();
  }
  const log = path.join(out, 'console.txt');
  fs.writeFileSync(log, messages.length ? `${messages.join('\n')}\n` : '');
  written.push(log);
  console.log(`${messages.length} console warnings or errors`);
  return written;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = await takeScreenshots(parseArgs(process.argv.slice(2)));
  files.forEach((file) => console.log(`Wrote ${file}`));
}
