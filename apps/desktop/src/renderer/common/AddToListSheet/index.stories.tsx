/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fn, userEvent } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import { MOST_LISTS } from '../../lib/listLimits';
import AddToListSheet from './index';

const meta = preview.meta({
  component: AddToListSheet,
  args: {
    lists: ['Watch later', 'Horror to watch alone', 'Marvel'].map((name) => ({
      id: name,
      name,
    })),
    checkedIds: ['Watch later'],
    onCreate: fn(),
    onToggle: fn(),
  },
  decorators: [
    (Story) => (
      <div className="max-w-80 rounded-md border border-border bg-popover p-1 text-popover-foreground">
        <Story />
      </div>
    ),
  ],
});

/** The title is in one of your lists. */
export const Default = meta.story();

/** New list becomes a field, and the lists stay under it. */
export const Naming = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'New list' }));
  },
});

/** At 100 lists you can still tick, but not make another. */
export const Full = meta.story({
  args: {
    lists: Array.from({ length: MOST_LISTS }, (_, i) => ({
      id: `${i}`,
      name: `List ${i + 1}`,
    })),
    checkedIds: ['0'],
  },
});
