/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import ConnectionsInApp from '../designs/ConnectionsInApp';

const meta = preview.meta({
  component: ConnectionsInApp,
  args: { size: 'desktop' },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});
const phone = {
  args: { size: 'phone' as const },
  globals: { viewport: { value: 'phone' } },
};

/** Invites for you first, then your connections, then the invites you sent. */
export const Desktop = meta.story();

/** The same, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web' },
  globals: { viewport: { value: 'web' } },
});

/** On the phone it opens from Matches, so it has a way back. */
export const Phone = meta.story(phone);

/** Nobody yet: what you'd get, and the way to start. */
export const Nobody = meta.story({ args: { count: 0, invites: false } });

/** The same, on the phone. */
export const NobodyPhone = meta.story({
  ...phone,
  args: { size: 'phone', count: 0, invites: false },
});

/** At 20 connections you can't invite, and it says what to do. */
export const Full = meta.story({ args: { count: 20, invites: false } });

/** The same, on the phone. */
export const FullPhone = meta.story({
  ...phone,
  args: { size: 'phone', count: 20, invites: false },
});

/** Someone invited you before you invited anyone: their invite comes first. */
export const FirstInvite = meta.story({ args: { count: 0 } });
