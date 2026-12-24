// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Screenshots Home and MovieView with made-up titles, whose posters are plain colors: a light, a dark, a
// mid-tone and a gray one. run.mjs shows today's real titles, so it can't promise a light or a dark poster, and
// two runs on different days don't match. Here every run draws the same pixels, so a "before" and an "after"
// can be compared exactly. It opens the built page in headless Chromium: no TMDB token, no Electron.
//
//   npm run build                                              build the app first
//   node claude-tools/screenshots/samples.mjs --out <folder>   write home.png and movieview-<sample>.png there
//   node claude-tools/screenshots/samples.mjs --out <folder> --renderer <folder> [--theme light]
//                                                              use another build's dist/renderer, or theme
//
// Playwright and its browser come from the wireframe export: npm --prefix scripts/wireframes ci, then
// npm --prefix scripts/wireframes run setup. `--browser <path>` uses another Chromium instead.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
// eslint-disable-next-line import/extensions -- no bundler here, so Node needs the .mjs
import { flagValue } from './run.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, '../..');
const DEFAULT_RENDERER = path.join(
  repo,
  'apps/desktop/release/app/dist/renderer'
);
const requireFromPackages = createRequire(
  path.join(repo, 'scripts/wireframes/package.json')
);

/** The made-up titles, by the color of their poster. */
export const SAMPLES = {
  light: '#ffd84d',
  // A deep blue: node-vibrant answers a very dark color with a brighter one of its own.
  dark: '#1d1da8',
  mid: '#e0483e',
  // No vibrant color in it, so the app uses its `poster-fallback` gray.
  gray: '#808080',
};

/**
 * Draws a picture as SVG: a plain poster, or a backdrop that goes from black to white, the two extremes that
 * can show through the header's tint.
 *
 * @param {string} url - The address the app asked for; a poster's file is named after its sample.
 * @returns {string} The SVG's source.
 * @example
 * pictureFor('https://image.tmdb.org/t/p/w780/dark.jpg'); // '<svg …><rect … fill="#1d1da8"/></svg>'
 */
export function pictureFor(url) {
  const color = SAMPLES[path.basename(url, '.jpg')];
  return color
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1170"><rect width="780" height="1170" fill="${color}"/></svg>`
    : '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><linearGradient id="g"><stop offset="0.4" stop-color="#000"/><stop offset="0.8" stop-color="#fff"/></linearGradient><rect width="1280" height="720" fill="url(#g)"/></svg>';
}

/**
 * Runs in the page before the app: stands in for the preload script, answering with the made-up titles.
 *
 * @param {string[]} names - The samples' names; each is a title's id and its poster's file name.
 * @returns {void}
 * @example
 * await page.addInitScript(fakeElectron, ['light', 'dark']); // window.electron.tmdb now answers
 */
function fakeElectron(names) {
  const titles = names.map((name) => ({
    id: name,
    title: `A ${name} poster`,
    posterPath: `/${name}.jpg`,
    backdropPath: '/backdrop.jpg',
    voteAverage: 7.8,
    releaseDate: '2021-04-19',
  }));
  const details = (id) => ({
    title: `A ${id} poster`,
    tagline: 'The tagline of a made-up title',
    overview:
      'The overview, long enough to cross from the dark side of the backdrop to its light side, where the tint lets the most of it through.',
    release_date: '2021-04-19T12:00:00',
    poster_path: `/${id}.jpg`,
    backdrop_path: '/backdrop.jpg',
    vote_average: 7.8,
    status: 'Released',
    original_language: 'en',
    budget: 1500000,
    revenue: 2500000000,
  });
  // Home's hero is picked at random.
  Math.random = () => 0;
  window.electron = {
    tmdb: {
      getConfiguration: async () => ({
        images: { secure_base_url: 'https://image.tmdb.org/t/p/' },
      }),
      getTopMovies: async () => ({ results: titles }),
      getTopSeries: async () => ({ results: titles }),
      getMovie: async (id) => details(id),
      getMovieTrailer: async () => 'abc123',
    },
  };
}

/**
 * Takes the screenshots, and says for each title which tint and text color the header drew.
 *
 * @param {{ out: string, renderer: string, theme: string, browser?: string }} options - The folder to
 *   write to, the built page's folder, the theme (`dark` or `light`), and a Chromium to use instead of Playwright's.
 * @returns {Promise<string[]>} The files it wrote.
 * @example
 * await takeSamples({ out: '/tmp/shots', renderer: '/…/dist/renderer', theme: 'dark' });
 * // → ['/tmp/shots/home.png', '/tmp/shots/movieview-light.png', …]
 */
async function takeSamples({ out, renderer, theme, browser: executablePath }) {
  const index = path.join(renderer, 'index.html');
  if (!fs.existsSync(index)) {
    throw new Error(`No build at ${renderer}. Run npm run build first.`);
  }
  const { chromium } = requireFromPackages('playwright');
  fs.mkdirSync(out, { recursive: true });
  const names = Object.keys(SAMPLES);
  const browser = await chromium.launch({ executablePath });
  try {
    return await Promise.all(
      ['home', ...names].map(async (name) => {
        const page = await browser.newPage({
          viewport: { width: 1280, height: 800 },
        });
        page.on('pageerror', (error) => console.log(`${name}: ${error}`));
        await page.addInitScript(fakeElectron, names);
        await page.route('https://image.tmdb.org/**', (route) =>
          route.fulfill({
            contentType: 'image/svg+xml',
            // node-vibrant reads the poster's pixels, which needs the image server's permission (CORS).
            headers: { 'access-control-allow-origin': '*' },
            body: pictureFor(route.request().url()),
          })
        );
        await page.goto(pathToFileURL(index).href);
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        await page.waitForSelector('a[href^="/movie/"] img');
        let file = path.join(out, 'home.png');
        if (name !== 'home') {
          file = path.join(out, `movieview-${name}.png`);
          await page.locator(`a[href="/movie/${name}"]`).first().click();
          await page.waitForSelector('[style*="--poster-tint"] h1');
        }
        // Let the tint, the fonts and the transitions settle.
        await page.waitForTimeout(1500);
        if (name !== 'home') {
          const drawn = await page.locator('h1').evaluate((title) => {
            const header = title.closest('[style*="--poster-tint"]');
            return `tint ${header.style.getPropertyValue('--poster-tint')}, text ${getComputedStyle(title).color}`;
          });
          console.log(`${name}: ${drawn}`);
        }
        // The whole page on Home, to see both of its sections.
        await page.screenshot({ path: file, fullPage: name === 'home' });
        return file;
      })
    );
  } finally {
    await browser.close();
  }
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const args = process.argv.slice(2);
  const out = flagValue(args, '--out');
  if (!out)
    throw new Error('Say where to write the screenshots: --out <folder>');
  const theme = flagValue(args, '--theme') ?? 'dark';
  if (!['dark', 'light'].includes(theme)) {
    throw new Error(`--theme is dark or light, not ${theme}`);
  }
  const files = await takeSamples({
    out: path.resolve(out),
    renderer: path.resolve(flagValue(args, '--renderer') ?? DEFAULT_RENDERER),
    theme,
    browser: flagValue(args, '--browser'),
  });
  files.forEach((file) => console.log(`Wrote ${file}`));
}
