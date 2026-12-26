// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Opens every story of a built Storybook in headless Chromium, in the dark and the light theme, takes a
// screenshot of each and lists the ones that crashed: `build-storybook` only finds stories that don't
// compile (#131). For a look at every story at once, or to compare a component before and after a change.
//
//   npm run build-storybook                             build it first
//   node claude-tools/stories/run.mjs --out <folder>    write <story>.dark.png and <story>.light.png there
//   node claude-tools/stories/run.mjs --out <folder> --only common-button
//                                                       only the stories whose id starts with this
//
//   --size 390x844                                      the window's size (1280x720 without it), for screens
//   --browser <path>                                    use this Chromium, when Playwright's own isn't there
//
// Playwright comes from the wireframe export script's folder: npm --prefix scripts/wireframes ci
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
// eslint-disable-next-line import/extensions -- no bundler here, so Node needs the .mjs
import { flagValue } from '../screenshots/run.mjs';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BUILT = path.join(repo, 'apps/desktop/storybook-static');
const requireFromPackages = createRequire(
  path.join(repo, 'scripts/wireframes/package.json')
);

// A made-up address: Playwright answers it with the built files, so no server has to run.
const ORIGIN = 'http://stories.test';
const THEMES = ['dark', 'light'];
// What Storybook sends when a story crashes: while React draws it, before that, or in its `play` function.
const CRASH_EVENTS = [
  'storyThrewException',
  'storyErrored',
  'playFunctionThrewException',
];

/**
 * Lists the pages to open: each story in each theme.
 *
 * @param {{ entries: Record<string, { id: string, type: string }> }} index - Storybook's index.json.
 * @param {string} [only] - Keep only the stories whose id starts with this.
 * @returns {{ name: string, url: string }[]} The screenshot's name and the page's address.
 * @example
 * pagesOf({ entries: { a: { id: 'common-button--primary', type: 'story' } } })[0];
 * // → { name: 'common-button--primary.dark',
 * //     url: 'http://stories.test/iframe.html?id=common-button--primary&viewMode=story&globals=theme:dark' }
 */
export function pagesOf(index, only = '') {
  return Object.values(index.entries)
    .filter(({ id, type }) => type === 'story' && id.startsWith(only))
    .flatMap(({ id }) =>
      THEMES.map((theme) => ({
        name: `${id}.${theme}`,
        url: `${ORIGIN}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`,
      }))
    );
}

/**
 * Reads a window size written as width x height.
 *
 * @param {string} [text] - Such as "390x844".
 * @returns {{ width: number, height: number } | undefined} The size, or `undefined` without a text.
 * @example
 * sizeOf('390x844'); // → { width: 390, height: 844 }
 */
export function sizeOf(text) {
  if (!text) return undefined;
  const [, width, height] = text.match(/^(\d+)x(\d+)$/) ?? [];
  if (!width) throw new Error(`Not a size: "${text}". Write 390x844.`);
  return { width: Number(width), height: Number(height) };
}

/**
 * Shortens an error to its first line, without colors: a failed `expect` prints the whole page after it.
 *
 * @param {string} message - The error's message.
 * @returns {string} Its first line, as plain text.
 * @example
 * firstLine('expect(element).toBeVisible()\n\nReceived: <html>…'); // → 'expect(element).toBeVisible()'
 */
export function firstLine(message) {
  return stripVTControlCharacters(message).split('\n')[0];
}

/**
 * Opens one story, waits until it has drawn and its `play` function has ended, and takes its picture.
 *
 * @param {import('playwright').BrowserContext} context - The browser window to open it in.
 * @param {{ name: string, url: string }} story - From `pagesOf`.
 * @param {string} out - The folder to write to.
 * @returns {Promise<string | undefined>} What went wrong, or `undefined` when the story is fine.
 * @example
 * await capture(context, { name: 'common-button--primary.dark', url: '…' }, '/tmp/shots'); // → undefined
 */
async function capture(context, { name, url }, out) {
  const page = await context.newPage();
  const missing = [];
  page.on('response', (response) => {
    if (response.status() === 404) missing.push(response.url());
  });
  try {
    await page.goto(url);
    // Storybook sends "storyFinished" for a story that crashed too, with the status "success". What went
    // wrong is in an event of its own, which its channel keeps.
    const crash = await page.waitForFunction(
      (events) => {
        // eslint-disable-next-line no-underscore-dangle -- Storybook's name for it
        const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
        if (!channel?.last('storyFinished')) return false;
        const errors = events.map((event) => channel.last(event)?.[0]);
        return { message: errors.find(Boolean)?.message };
      },
      CRASH_EVENTS,
      { timeout: 15000 }
    );
    await page.evaluate(() => document.fonts.ready);
    // An image that can't load is complete too, so this ends; its address is in `missing`.
    await page.waitForFunction(() =>
      [...document.images].every((image) => image.complete)
    );
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    const { message } = await crash.jsonValue();
    if (message) return `${name}: ${firstLine(message)}`;
    if (missing.length > 0) return `${name}: not found: ${missing.join(', ')}`;
    return undefined;
  } catch (error) {
    return `${name}: ${firstLine(error.message)}`;
  } finally {
    await page.close();
  }
}

/**
 * Takes a picture of every story, a few at a time.
 *
 * @param {{ out: string, only?: string, size?: string, browser?: string }} options - The folder to write to
 *   (created when it isn't there), the start of the story ids to keep, the window's size, and another Chromium's
 *   path.
 * @returns {Promise<{ count: number, problems: string[] }>} How many pictures, and what went wrong.
 * @example
 * await captureAll({ out: '/tmp/shots', only: 'common-button' }); // → { count: 8, problems: [] }
 */
export async function captureAll({ out, only, size, browser }) {
  const indexFile = path.join(BUILT, 'index.json');
  if (!fs.existsSync(indexFile)) {
    throw new Error('No built Storybook. Run npm run build-storybook first.');
  }
  const stories = pagesOf(JSON.parse(fs.readFileSync(indexFile, 'utf8')), only);
  if (stories.length === 0) throw new Error(`No story starts with "${only}"`);
  fs.mkdirSync(out, { recursive: true });

  // Loaded here, so pagesOf can be tested without Playwright installed.
  const { chromium } = requireFromPackages('playwright');
  const chrome = await chromium.launch({ executablePath: browser });
  const problems = [];
  try {
    // Reduced motion, so no picture catches a transition halfway.
    const context = await chrome.newContext({
      reducedMotion: 'reduce',
      // Playwright's own size when it's undefined.
      viewport: sizeOf(size),
    });
    await context.route(`${ORIGIN}/**`, (route) => {
      const file = path.join(BUILT, new URL(route.request().url()).pathname);
      return route.fulfill(
        fs.existsSync(file) ? { path: file } : { status: 404 }
      );
    });
    const queue = [...stories];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        /* eslint-disable no-await-in-loop -- each worker opens one story after another */
        while (queue.length > 0) {
          const problem = await capture(context, queue.shift(), out);
          if (problem) problems.push(problem);
        }
        /* eslint-enable no-await-in-loop */
      })
    );
  } finally {
    await chrome.close();
  }
  return { count: stories.length, problems };
}

// Only when Node runs this file, not when a test imports it.
if (import.meta.main) {
  const args = process.argv.slice(2);
  const out = flagValue(args, '--out');
  if (!out) throw new Error('Say where to write the pictures: --out <folder>');
  const { count, problems } = await captureAll({
    out: path.resolve(out),
    only: flagValue(args, '--only'),
    size: flagValue(args, '--size'),
    browser: flagValue(args, '--browser'),
  });
  console.log(`${count} pictures in ${out}, ${problems.length} problems`);
  problems.forEach((problem) => console.error(problem));
  if (problems.length > 0) process.exitCode = 1;
}
