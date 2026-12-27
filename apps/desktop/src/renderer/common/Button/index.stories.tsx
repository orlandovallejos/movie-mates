/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { Play, Trash2 } from 'lucide-react';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from './index';

const meta = preview.meta({
  component: Button,
  // Every story starts from these props. `fn()` is a stand-in that writes each click in the Actions panel.
  args: { children: 'Watch trailer', onClick: fn() },
  // The Controls panel can't list cva's variants by itself, so it would offer a text box.
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'quiet', 'destructive', 'outlined'],
    },
    size: { control: 'select', options: [undefined, 'compact'] },
  },
});

/** The one main action on a screen. */
export const Primary = meta.story({ args: { variant: 'primary' } });

/** Over an image, which shows through it, blurred. The image here is a gradient made of tokens. */
export const Secondary = meta.story({
  args: { variant: 'secondary' },
  decorators: [
    (Story) => (
      <div className="bg-linear-to-r from-rating-low to-window-maximize p-page">
        <Story />
      </div>
    ),
  ],
});

/** The other choice next to a main action, or a quiet action on its own. */
export const Quiet = meta.story({
  args: { variant: 'quiet', children: 'Cancel' },
});

/** An action that deletes something: red, and with an icon, so the color isn't the only sign. */
export const Destructive = meta.story({
  // The label is an icon and text here, which the Controls panel can't edit.
  argTypes: { children: { control: false } },
  args: {
    variant: 'destructive',
    children: (
      <>
        <Trash2 aria-hidden="true" />
        Delete
      </>
    ),
  },
});

/** A main action with less space at its sides, to sit next to a quiet one in a dialog. */
export const Compact = meta.story({
  args: { size: 'compact', children: 'Create' },
});

/** A small action inside content, often with an icon. It takes the color of the text around it. */
export const Outlined = meta.story({
  // The label is an icon and text here, which the Controls panel can't edit.
  argTypes: { children: { control: false } },
  args: {
    variant: 'outlined',
    children: (
      <>
        <Play aria-hidden="true" />
        <span>Watch trailer</span>
      </>
    ),
  },
});

/** Dimmed, and a click does nothing. */
export const Disabled = meta.story({ args: { disabled: true } });

/** Reached with the Tab key: the focus ring every control has. */
export const Focused = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
  },
});

/** A link that looks like a button: `asChild` gives the look to the child, so it's still an `<a>`. */
export const AsLink = meta.story({
  // The label is the link here, which the Controls panel can't edit.
  argTypes: { children: { control: false } },
  args: { asChild: true, children: <a href="#likes">See your Likes</a> },
});
