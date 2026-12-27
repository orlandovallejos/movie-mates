/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import Avatar from './index';

const meta = preview.meta({ component: Avatar, args: { name: 'Sam' } });

/** The first letter, for someone without a photo. */
export const Initial = meta.story();

/** Their photo. */
export const Photo = meta.story({
  args: { photo: '/images/w780/poster.svg' },
});

/** On the screen of an invite. */
export const Large = meta.story({ args: { isLarge: true } });

/** An invite nobody has accepted. */
export const Nobody = meta.story({ args: { name: undefined } });
