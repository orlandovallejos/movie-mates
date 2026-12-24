// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Checks that a trailer plays in the packaged app (#235). The packaged app opens its page from a file, and
// `npm start` opens it from http://localhost, so YouTube can accept one and refuse the other. This opens the
// first of Home's titles that has a trailer, prints the headers the app really sent for the player, presses
// play, and says whether the video moves.
//
//   npm run package                                  build the app first
//   node claude-tools/trailer/check.mjs --app <path to Movie Mates.app> --out <folder>
//                                                    write trailer.jpg and playing.jpg there
//
// It needs apps/desktop/.env (the TMDB token): the app is started from apps/desktop, where dotenv looks.
// Playwright comes from the wireframe export script's folder: npm --prefix scripts/wireframes ci
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { flagValue } from '../screenshots/run.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, '../..');
const DESKTOP = path.join(repo, 'apps/desktop');
const requireFromPackages = createRequire(
  path.join(repo, 'scripts/wireframes/package.json')
);

// How many of Home's titles to try, in order, for one with a trailer.
const TRAILER_TRIES = 10;
const PLAYER = 'iframe[src*="youtube"]';

/**
 * Finds the address for DevTools in what the app prints when it starts.
 *
 * @param {string} output - What the app has written to its error output so far.
 * @returns {string | undefined} The address, or `undefined` when it hasn't been printed yet.
 * @example
 * devToolsAddress('DevTools listening on ws://127.0.0.1:50123/devtools/browser/ab');
 * // → 'ws://127.0.0.1:50123/devtools/browser/ab'
 */
export function devToolsAddress(output) {
  return output.match(/DevTools listening on (ws:\/\/\S+)/)?.[1];
}

/**
 * Finds the player's error in the text it shows. By its text, since YouTube changes its class names.
 *
 * @param {string} text - All the text in the player.
 * @returns {string} The error, or an empty string when there is none.
 * @example
 * playerError('Video player configuration error\nError 153'); // → 'Error 153'
 * playerError('Official Trailer'); // → ''
 */
export function playerError(text) {
  return text.match(/\bError \d+/)?.[0] ?? '';
}

/**
 * Starts the packaged app with a throwaway profile and a DevTools port. The app's fuses turn off Node's
 * inspector, so this is Chromium's own port, on a free number.
 *
 * @param {string} appPath - The packaged `Movie Mates.app`.
 * @param {string} profile - An empty folder for the app's data.
 * @returns {Promise<{ child: import('node:child_process').ChildProcess, address: string }>} The running
 *   app and its DevTools address. Throws when it isn't ready within 20 seconds.
 * @example
 * await startApp('/…/Movie Mates.app', '/tmp/profile'); // → { child, address: 'ws://127.0.0.1:…' }
 */
async function startApp(appPath, profile) {
  const child = spawn(
    path.join(appPath, 'Contents/MacOS/Movie Mates'),
    [
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      // Otherwise macOS asks for the keychain password, where the app keeps its cookie key.
      '--use-mock-keychain',
    ],
    { cwd: DESKTOP, stdio: ['ignore', 'ignore', 'pipe'] }
  );
  const address = await new Promise((resolve, reject) => {
    let output = '';
    const fail = (why) => {
      child.kill();
      reject(new Error(`${why}\n${output}`));
    };
    const timer = setTimeout(() => fail('The app did not start'), 20000);
    child.on('error', (error) => fail(error.message));
    child.on('exit', () => fail('The app closed'));
    child.stderr.on('data', (chunk) => {
      output += chunk;
      const found = devToolsAddress(output);
      if (found) {
        clearTimeout(timer);
        resolve(found);
      }
    });
  });
  return { child, address };
}

/**
 * Opens the trailer of the first of Home's titles that has one.
 *
 * @param {import('playwright').Page} page - The app's window, on Home.
 * @returns {Promise<string>} The title. Throws when none of the first TRAILER_TRIES has a trailer.
 * @example
 * await openTrailer(page); // → 'Dune: Part Three'
 */
async function openTrailer(page) {
  const play = page.getByText('Play trailer', { exact: true });
  // One title at a time: each try starts from the screen the last one left.
  /* eslint-disable no-await-in-loop */
  for (let i = 0; i < TRAILER_TRIES; i += 1) {
    await page.locator('a[href^="/movie/"]').nth(i).click({ timeout: 30000 });
    // MovieView asks TMDB for the videos after it draws, so give the button a moment to appear.
    await play.waitFor({ timeout: 4000 }).catch(() => {});
    if (await play.count()) {
      const title = await page.locator('h1').first().innerText();
      await play.click();
      return title;
    }
    await page.getByLabel('Go back').click();
  }
  /* eslint-enable no-await-in-loop */
  throw new Error(`None of Home's first ${TRAILER_TRIES} titles has a trailer`);
}

/**
 * Opens a trailer in the packaged app, presses play, and reports what happened.
 *
 * @param {{ appPath: string, out: string }} options - The packaged app, and the folder for the pictures.
 * @returns {Promise<{ title: string, requests: object[], error: string, seconds: number }>} The title;
 *   each request for the player's page, with the `Referer` it carried; the player's error text, empty when
 *   it has none; and how many seconds of video played.
 * @example
 * await checkTrailer({ appPath: '/…/Movie Mates.app', out: '/tmp/shots' });
 * // → { title: 'Dune: Part Three', requests: [{ page: 'file:', url: '…', referer: 'https://…' }], error: '', seconds: 3.9 }
 */
async function checkTrailer({ appPath, out }) {
  const { chromium } = requireFromPackages('playwright');
  fs.mkdirSync(out, { recursive: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'movie-mates-'));
  let child;
  try {
    const app = await startApp(appPath, profile);
    child = app.child;
    const browser = await chromium.connectOverCDP(app.address);
    const [context] = browser.contexts();
    const page = context.pages()[0] ?? (await context.waitForEvent('page'));
    const sent = [];
    context.on('request', (request) => {
      if (/youtube[^/]*\/embed\//.test(request.url())) sent.push(request);
    });

    const title = await openTrailer(page);
    await page.waitForSelector(PLAYER);
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(out, 'trailer.jpg') });

    const player = page.frameLocator(PLAYER);
    const error = playerError(await player.locator('body').innerText());
    let seconds = 0;
    if (!error) {
      await page.locator(PLAYER).click();
      await page.waitForTimeout(6000);
      seconds = await player
        .locator('video')
        .first()
        .evaluate((video) => video.currentTime);
      await page.screenshot({ path: path.join(out, 'playing.jpg') });
    }
    const requests = await Promise.all(
      sent.map(async (request) => ({
        page: new URL(page.url()).protocol,
        url: request.url(),
        referer: (await request.allHeaders()).referer ?? '(none)',
      }))
    );
    return { title, requests, error, seconds };
  } finally {
    // A program ended by a signal has no exit code, only the signal's name.
    if (child && child.exitCode === null && child.signalCode === null) {
      child.kill();
      await once(child, 'exit');
    }
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  }
}

if (
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const args = process.argv.slice(2);
  const appPath = flagValue(args, '--app');
  const out = flagValue(args, '--out');
  if (!appPath || !out) {
    throw new Error('Usage: check.mjs --app <Movie Mates.app> --out <folder>');
  }
  const result = await checkTrailer({
    appPath: path.resolve(appPath),
    out: path.resolve(out),
  });
  console.log(JSON.stringify(result, null, 2));
  if (result.error || result.seconds === 0) process.exitCode = 1;
}
