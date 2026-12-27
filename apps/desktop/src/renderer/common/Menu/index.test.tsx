/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Pencil } from 'lucide-react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { Menu, MenuContent, MenuItem, MenuTrigger } from './index';

/**
 * Opens a menu with one action, from the keyboard.
 *
 * @returns The action's callback, as a mock, and user-event with Jest's fake timers.
 * @example
 * const { onSelect, user } = await openMenu();
 */
const openMenu = async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onSelect = jest.fn();
  render(
    <Menu>
      <MenuTrigger>More</MenuTrigger>
      <MenuContent>
        <MenuItem icon={Pencil} onSelect={onSelect}>
          Rename
        </MenuItem>
      </MenuContent>
    </Menu>
  );
  await user.tab();
  await user.keyboard('{Enter}');
  return { onSelect, user };
};

describe('<Menu />', () => {
  it('should run the action that is chosen, and close', async () => {
    const { onSelect, user } = await openMenu();
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should give the focus back to its button after Esc', async () => {
    const { onSelect, user } = await openMenu();
    await user.keyboard('{Escape}');
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'More' })).toHaveFocus();
  });
});
