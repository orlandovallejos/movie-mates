import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const BUILT = path.join(__dirname, '../storybook-static');
const BASELINES = path.join(__dirname, 'baselines');
const THEMES = ['dark', 'light'];

// A made-up address: Playwright answers it with the built files, so no server has to run.
const ORIGIN = 'http://stories.test';

// What Storybook sends when a story crashes: while React draws it, before that, or in its `play` function.
const CRASH_EVENTS = [
  'storyThrewException',
  'storyErrored',
  'playFunctionThrewException',
];

/**
 * Lists the stories of the built Storybook, from the index it writes. A new story is tested without adding it
 * anywhere.
 *
 * @returns The id of every story.
 * @example
 * storyIds(); // → ['common-button--primary', 'common-button--secondary', …]
 */
function storyIds(): string[] {
  const file = path.join(BUILT, 'index.json');
  if (!fs.existsSync(file)) {
    throw new Error('No built Storybook. Run npm run build-storybook first.');
  }
  const index: { entries: Record<string, { id: string; type: string }> } =
    JSON.parse(fs.readFileSync(file, 'utf8'));
  return Object.values(index.entries)
    .filter(({ type }) => type === 'story')
    .map(({ id }) => id);
}

/**
 * Answers the page's requests with the built Storybook's files. Any other address is refused, so a story can't
 * depend on the network.
 *
 * @param page - The page to answer.
 * @returns A list that fills up with the addresses that weren't found, or were refused.
 * @example
 * const missing = await serveStorybook(page);
 * await page.goto('http://stories.test/iframe.html?id=common-button--primary');
 * missing; // → []
 */
async function serveStorybook(page: Page): Promise<string[]> {
  const missing: string[] = [];
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url());
    const file = path.join(BUILT, pathname);
    if (origin === ORIGIN && fs.existsSync(file)) {
      await route.fulfill({ path: file });
    } else {
      missing.push(route.request().url());
      await route.abort();
    }
  });
  return missing;
}

/**
 * Waits until the story has drawn, its `play` function has ended, and its fonts and images are in.
 *
 * @param page - The page, already at the story's address.
 * @returns The error's message when the story crashed, or `undefined`.
 * @example
 * await storyDrawn(page); // → undefined
 */
async function storyDrawn(page: Page): Promise<string | undefined> {
  // Storybook sends "storyFinished" for a story that crashed too. What went wrong is in an event of its own,
  // which its channel keeps.
  const result = await page.waitForFunction((events) => {
    const channel = (window as any).__STORYBOOK_ADDONS_CHANNEL__; // eslint-disable-line
    if (!channel?.last('storyFinished')) return false;
    const errors = events.map((event) => channel.last(event)?.[0]);
    return { crash: errors.find(Boolean)?.message as string | undefined };
  }, CRASH_EVENTS);
  await page.evaluate(() => document.fonts.ready);
  // An image that can't load is complete too, so this ends; its address is in `missing`.
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete)
  );
  const { crash } = (await result.jsonValue()) as { crash?: string };
  return crash;
}

const ids = storyIds();

ids.forEach((id) => {
  THEMES.forEach((theme) => {
    test(`${id} ${theme}`, async ({ page }) => {
      const missing = await serveStorybook(page);
      await page.goto(
        `${ORIGIN}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`
      );
      expect(await storyDrawn(page), 'the story crashed').toBeUndefined();
      expect(missing, 'files the story could not load').toEqual([]);
      await expect(page).toHaveScreenshot(`${id}-${theme}.png`);
    });
  });
});

// Without this, the picture of a renamed or deleted story would stay in the repo forever.
test('every baseline belongs to a story', () => {
  const expected = ids.flatMap((id) => THEMES.map((t) => `${id}-${t}.png`));
  const extra = fs
    .readdirSync(BASELINES)
    .filter((file) => !expected.includes(file));
  expect(extra).toEqual([]);
});
