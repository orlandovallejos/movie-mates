import preview from '#storybook/preview';
import PrivateBadge from './index';

const meta = preview.meta({
  component: PrivateBadge,
  args: { children: 'Only you can see your Likes' },
});

/** On Likes. It says who can see it in words, so nobody has to know what the lock means. */
export const Likes = meta.story();

/** The same cue on your own lists. */
export const YourLists = meta.story({
  args: { children: 'Only you can see your lists' },
});
