import { defineConfig } from '@playwright/test';

/*
 * Two checks of every Storybook story, in both themes: it looks like its picture in screenshots/baselines
 * (stories.shots.ts, #134), and axe finds no accessibility problem in it (accessibility.shots.ts, #135). They
 * open the built Storybook, so build it first. How to run them, and update the pictures: CONTRIBUTING.md.
 */
export default defineConfig({
  testDir: './screenshots',
  // Not `.test.ts`: Jest looks for that name, and would try to run them too.
  testMatch: '*.shots.ts',
  // Where a failed test leaves its pictures: expected, actual, and what differs.
  outputDir: './screenshots/results',
  // One flat folder. Playwright would add the system's name to each file, but only Linux makes these.
  snapshotPathTemplate: '{testDir}/baselines/{arg}{ext}',
  // Letters are drawn differently on each system, so a Mac or Windows run would never match. There the tests
  // still open every story and fail on a crash; they only skip the comparison.
  ignoreSnapshots: process.platform !== 'linux',
  // A missing baseline fails, instead of being written and passing next time.
  updateSnapshots: 'none',
  // Tests in the same file run at the same time too: each file has one per story.
  fullyParallel: true,
  // No second chance: a test that passes only sometimes is a bug to fix, not to hide.
  retries: 0,
  // `list` prints each story in the terminal. `html` is the page that shows a difference side by side.
  reporter: [
    ['list'],
    ['html', { outputFolder: './screenshots/report', open: 'never' }],
  ],
  expect: {
    toHaveScreenshot: {
      // How far a pixel's color may be from the baseline, from 0 to 1. Playwright's 0.2 lets a small change to a
      // color token pass, and catching those is the point.
      threshold: 0,
      // Finish CSS animations and transitions before the picture (this is the default, written down because
      // the tests depend on it).
      animations: 'disabled',
    },
  },
  use: {
    // The same window on every machine: the wireframes' desktop frame, at one image pixel per CSS pixel.
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    // Dates and numbers are written in the reader's language and time zone, so fix both.
    locale: 'en-US',
    timezoneId: 'UTC',
    // Components that animate from JavaScript ask for this. `animations` above only stops CSS.
    contextOptions: { reducedMotion: 'reduce' },
  },
});
