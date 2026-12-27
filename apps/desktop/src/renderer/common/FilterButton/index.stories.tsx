/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import FilterButton from './index';

const meta = preview.meta({
  component: FilterButton,
  args: { children: 'Movies and TV shows' },
});

/** Closed. M5 gives it a menu. */
export const Closed = meta.story();
