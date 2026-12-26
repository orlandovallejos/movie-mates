import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openStory, storyIds, THEMES } from './storybook';

// axe's rules for WCAG 2.2 AA (A11Y-1), which includes everything from the versions before it. Its "best
// practice" rules stay out: they ask for a main landmark and an h1, which a page has and a lone button doesn't.
const WCAG_AA = [
  ...['wcag2a', 'wcag2aa'],
  ...['wcag21a', 'wcag21aa'],
  ...['wcag22a', 'wcag22aa'],
];

storyIds().forEach((id) => {
  THEMES.forEach((theme) => {
    test(`${id} ${theme}`, async ({ page }) => {
      await openStory(page, id, theme);
      const { violations } = await new AxeBuilder({ page })
        .withTags(WCAG_AA)
        .analyze();
      // Only what helps to fix it: axe's whole answer is hundreds of lines.
      const problems = violations.map(({ impact, help, helpUrl, nodes }) => ({
        problem: `${help} (${impact})`,
        elements: nodes.map(({ html, failureSummary }) => ({
          html,
          why: failureSummary,
        })),
        more: helpUrl,
      }));
      expect(problems, 'accessibility problems').toEqual([]);
    });
  });
});
