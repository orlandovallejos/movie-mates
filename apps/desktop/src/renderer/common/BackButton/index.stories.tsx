/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import { fn } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import BackButton from './index';

const meta = preview.meta({
  component: BackButton,
  args: { children: 'Matches', onClick: fn() },
});

/** It says where it goes, not only "Back". */
export const Default = meta.story();
