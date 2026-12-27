/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import MatchesInApp from '../designs/MatchesInApp';

const meta = preview.meta({
  component: MatchesInApp,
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

/** One row per person, with what's new. */
export const Desktop = meta.story();

/** The same, in a laptop's browser. */
export const Web = meta.story(web);

/** The phone has no room for the posters. */
export const Phone = meta.story(phone);

/** The other person just liked a title of yours. It says which one, never when you or they liked it (P2). */
export const NewMatch = meta.story({ args: { hasNewMatch: true } });

/** The same, in a laptop's browser. */
export const NewMatchWeb = meta.story({
  ...web,
  args: { size: 'web', hasNewMatch: true },
});

/** The same, on the phone, over the tab bar. */
export const NewMatchPhone = meta.story({
  ...phone,
  args: { size: 'phone', hasNewMatch: true },
});
