/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { expect, userEvent } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import sampleTitles from '../../designs/sampleTitles';
import ListCard from './index';

const meta = preview.meta({
  component: ListCard,
  args: {
    name: 'Sunday films',
    count: 9,
    titles: sampleTitles(9),
    href: '#sunday-films',
  },
  // A card is as wide as its column in the grid.
  decorators: [
    (Story) => (
      <ul className="w-60">
        <Story />
      </ul>
    ),
  ],
});

/** Its first four posters, its name and its count. */
export const Default = meta.story();

/** Fewer than four titles: the other places are plain tiles. */
export const FewTitles = meta.story({
  args: { name: 'Binge-watch', count: 1, titles: sampleTitles(1) },
});

/** A list without titles. */
export const Empty = meta.story({
  args: { name: 'Road trip', count: 0, titles: [] },
});

/** The longest name, 50 characters, wraps to a second line. */
export const LongName = meta.story({
  args: { name: 'Films my sister keeps telling me to watch, someday' },
});

/** The whole card is one stop for Tab. */
export const Focused = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
  },
});
