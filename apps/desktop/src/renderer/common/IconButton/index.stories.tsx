/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Ellipsis } from 'lucide-react';
import { expect, fn, userEvent } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import IconButton from './index';

const meta = preview.meta({
  component: IconButton,
  args: { icon: Ellipsis, label: 'More about Night Shift', onClick: fn() },
  argTypes: { icon: { control: false } },
  decorators: [
    (Story) => (
      <div className="p-4">
        <Story />
      </div>
    ),
  ],
});

/** On a page, with a border. */
export const OnAPage = meta.story({
  args: { className: 'border border-input shadow-none' },
});

/** On a poster: the disc has the page's color, so the icon reads on any picture. */
export const OnAPoster = meta.story({
  decorators: [
    (Story) => (
      <div className="w-36 rounded-md bg-linear-to-r from-rating-low to-window-maximize p-2">
        <Story />
      </div>
    ),
  ],
});

/** Reached with the Tab key. */
export const Focused = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
  },
});
