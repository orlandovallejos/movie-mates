/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import { expect, userEvent, within } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import ConnectionsInApp from '../designs/ConnectionsInApp';

const meta = preview.meta({
  title: 'Connections/Actions',
  component: ConnectionsInApp,
  args: { size: 'desktop' },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});
const web = {
  args: { size: 'web' as const },
  globals: { viewport: { value: 'web' } },
};
const phone = {
  args: { size: 'phone' as const },
  globals: { viewport: { value: 'phone' } },
};

/** The link, and what the other person will see. */
export const Invite = meta.story({ args: { open: 'invite' } });

/** The same, in a laptop's browser. */
export const InviteWeb = meta.story({
  ...web,
  args: { size: 'web', open: 'invite' },
});

/** The same, on the phone: a sheet. */
export const InvitePhone = meta.story({
  ...phone,
  args: { size: 'phone', open: 'invite' },
});

/** What you can do with one connection. Ending it comes last, after a line. */
export const PersonMenu = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'More about Sam' })
    );
  },
});

/** The same, on the phone: a sheet. */
export const PersonMenuPhone = meta.story({
  ...phone,
  args: { size: 'phone', open: 'menu' },
});

/** It names what goes, for both, and what stays. */
export const End = meta.story({ args: { open: 'end' } });

/** The same, in a laptop's browser. */
export const EndWeb = meta.story({
  ...web,
  args: { size: 'web', open: 'end' },
});

/** The same, on the phone. Its app shows the system's own alert, with these words. */
export const EndPhone = meta.story({
  ...phone,
  args: { size: 'phone', open: 'end' },
});

/** The person is gone from the list, and the message offers no Undo: the shared list is deleted. */
export const Ended = meta.story({
  args: { open: 'end' },
  play: async ({ canvas }) => {
    await userEvent.click(
      await within(document.body).findByRole('button', {
        name: 'End connection',
      })
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Your connection with Sam has ended.'
    );
  },
});

/** Revoking asks nothing, because Undo brings the invite back. */
export const Revoked = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Revoke link made Nov 10' })
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Invite revoked.'
    );
  },
});

/** Declining tells you, right there, that the other person won't know. */
export const Declined = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Decline Priya' })
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      "Declined. Priya won't be told."
    );
  },
});
