import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import RatingRing from './index';

const meta = preview.meta({
  component: RatingRing,
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 10, step: 0.1 } },
  },
});

/** 7 or more. */
export const High = meta.story({ args: { value: 7.8 } });

/** From 4 up to 7. */
export const Medium = meta.story({ args: { value: 5.5 } });

/** Under 4. */
export const Low = meta.story({ args: { value: 2.1 } });

/** No votes yet: a 0, and no arc. */
export const Zero = meta.story({ args: { value: 0 } });
