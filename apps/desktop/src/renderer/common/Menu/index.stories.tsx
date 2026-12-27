/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import IconButton from '../IconButton';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from './index';

const meta = preview.meta({
  component: MenuContent,
  argTypes: { children: { control: false } },
  args: { align: 'start' },
  render: ({ align }) => (
    <Menu>
      <MenuTrigger asChild>
        <IconButton icon={Ellipsis} label="More about Sunday films" />
      </MenuTrigger>
      <MenuContent align={align}>
        <MenuItem icon={Pencil} onSelect={fn()}>
          Rename
        </MenuItem>
        <MenuSeparator />
        <MenuItem icon={Trash2} destructive onSelect={fn()}>
          Delete list
        </MenuItem>
      </MenuContent>
    </Menu>
  ),
});

/** Closed: only its button shows. */
export const Closed = meta.story();

/** Open. What deletes something comes last, after a line, in red and with an icon. */
export const Open = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
    await within(document.body).findByRole('menu');
  },
});

/** From the keyboard: Enter opens it, the arrows move, and End goes to the last action. */
export const Highlighted = meta.story({
  play: async ({ canvas }) => {
    canvas.getByRole('button').focus();
    await userEvent.keyboard('{Enter}');
    const menu = await within(document.body).findByRole('menu');
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement as HTMLElement)
    );
    await userEvent.keyboard('{End}');
    await expect(
      within(menu).getByRole('menuitem', { name: 'Delete list' })
    ).toHaveFocus();
  },
});
