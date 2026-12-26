import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openStory, storyIds, THEMES } from './storybook';

const BASELINES = path.join(__dirname, 'baselines');

const ids = storyIds();

ids.forEach((id) => {
  THEMES.forEach((theme) => {
    test(`${id} ${theme}`, async ({ page }) => {
      await openStory(page, id, theme);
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
