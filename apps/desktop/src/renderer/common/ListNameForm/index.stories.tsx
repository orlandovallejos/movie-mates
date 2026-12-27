/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fn, userEvent } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import Button from '../Button';
import ListNameForm from './index';

const meta = preview.meta({
  component: ListNameForm,
  args: { submit: 'Create', taken: ['Watch later'], onSave: fn() },
  argTypes: { cancel: { control: false } },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
});

/** Alone, as in the phone's sheet. An empty name can't be saved. */
export const Default = meta.story();

/** With Cancel, as in a dialog. */
export const WithCancel = meta.story({
  args: { name: 'Marvel', cancel: <Button variant="quiet">Cancel</Button> },
});

/** Two lists can't have the same name, whatever the capitals. */
export const Taken = meta.story({
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('Name'), 'watch LATER');
  },
});
