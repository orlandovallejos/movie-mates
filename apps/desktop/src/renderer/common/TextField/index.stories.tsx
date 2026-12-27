/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fn, userEvent } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import TextField from './index';

const meta = preview.meta({
  component: TextField,
  args: { label: 'Name', value: 'Sunday films', maxLength: 50, onChange: fn() },
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
});

/** With a value, and how much of the limit it uses. */
export const Filled = meta.story();

/** Nothing typed yet. */
export const Empty = meta.story({ args: { value: '' } });

/** While typing. */
export const Focused = meta.story({ play: () => userEvent.tab() });

/** What's wrong, in words, under the field. */
export const Invalid = meta.story({
  args: { error: 'You already have a list with this name.' },
});
