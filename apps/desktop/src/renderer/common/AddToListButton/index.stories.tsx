/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fn } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import AddToListButton from './index';

const meta = preview.meta({
  component: AddToListButton,
  args: { listName: 'Watch later', isIn: false, onToggle: fn() },
  decorators: [
    (Story) => (
      <div className="flex">
        <Story />
      </div>
    ),
  ],
});

/** The main part names the list you added to last. */
export const NotIn = meta.story();

/** The title is in that list: a click takes it out. */
export const In = meta.story({ args: { isIn: true } });

/** While the page loads, and without a connection. */
export const Disabled = meta.story({ args: { disabled: true } });
