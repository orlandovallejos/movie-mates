/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import { expect, fn } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import AnswerInvite from './AnswerInvite';

const meta = preview.meta({
  component: AnswerInvite,
  args: { name: 'Sam', until: 'Nov 17', onAccept: fn(), onDecline: fn() },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});

/** Both answers have the same weight, and none has the focus. */
export const Desktop = meta.story({
  play: async ({ canvas }) => {
    const [accept, decline] = canvas.getAllByRole('button');
    await expect(accept.className).toBe(decline.className);
    await expect(document.body).toHaveFocus();
  },
});

/** The same, in a laptop's browser, where most invites open. */
export const Web = meta.story({ globals: { viewport: { value: 'web' } } });

/** The same, on the phone. */
export const Phone = meta.story({ globals: { viewport: { value: 'phone' } } });
