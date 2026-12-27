/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import AddToListSheet from '../AddToListSheet';
import AddToListButton from './index';

const LISTS = ['Watch later', 'Marvel'].map((name) => ({ id: name, name }));

/**
 * Renders the button with your lists behind its arrow, and opens them.
 *
 * @param lists - Your lists.
 * @returns The callbacks, as mocks; the panel's queries; user-event; and `rerender`, with other lists.
 * @example
 * const { onToggle, panel, user } = await openLists();
 */
const openLists = async (lists = LISTS) => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onCreate = jest.fn();
  const onToggle = jest.fn();
  /**
   * The button and its lists.
   *
   * @param shown - The lists to show.
   * @returns Both.
   * @example
   * render(button(LISTS));
   */
  const button = (shown: typeof LISTS) => (
    <AddToListButton listName="Watch later" isIn onToggle={jest.fn()}>
      <AddToListSheet
        lists={shown}
        checkedIds={['Watch later']}
        onCreate={onCreate}
        onToggle={onToggle}
      />
    </AddToListButton>
  );
  const { rerender } = render(button(lists));
  await user.click(screen.getByRole('button', { name: 'Choose a list' }));
  return {
    onCreate,
    onToggle,
    panel: within(screen.getByRole('dialog', { name: 'Add to list' })),
    user,
    show: (shown: typeof LISTS) => rerender(button(shown)),
  };
};

describe('<AddToListButton />', () => {
  it.each([
    [false, 'Add to Watch later'],
    [true, 'In Watch later'],
  ])('should name the last used list (in it: %s)', async (isIn, name) => {
    const onToggle = jest.fn();
    render(
      <AddToListButton listName="Watch later" isIn={isIn} onToggle={onToggle} />
    );
    screen.getByRole('button', { name }).click();
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('should add and remove by ticking, and stay open', async () => {
    const { onToggle, panel, user } = await openLists();
    expect(panel.getByRole('checkbox', { name: 'Watch later' })).toBeChecked();
    await user.click(panel.getByRole('checkbox', { name: 'Watch later' }));
    await user.click(panel.getByRole('checkbox', { name: 'Marvel' }));
    expect(onToggle.mock.calls).toEqual([
      ['Watch later', false],
      ['Marvel', true],
    ]);
  });

  it('should keep the order while open, with a new list first', async () => {
    const { panel, show } = await openLists();
    show([{ id: 'New', name: 'New' }, LISTS[1], LISTS[0]]);
    expect(
      panel.getAllByRole('checkbox').map((box) => box.closest('label'))
    ).toEqual(
      ['New', 'Watch later', 'Marvel'].map((n) =>
        panel.getByText(n).closest('label')
      )
    );
  });

  it('should make a list right there', async () => {
    const { onCreate, panel, user } = await openLists();
    await user.click(panel.getByRole('button', { name: 'New list' }));
    expect(panel.getByLabelText('Name')).toHaveFocus();
    await user.keyboard('Cozy autumn{Enter}');
    expect(onCreate).toHaveBeenCalledWith('Cozy autumn');
    expect(panel.getByRole('button', { name: 'New list' })).toHaveFocus();
  });

  it('should go back to the lists with Esc in the field, then close', async () => {
    const { panel, user } = await openLists();
    await user.click(panel.getByRole('button', { name: 'New list' }));
    await user.keyboard('{Escape}');
    expect(panel.getByRole('button', { name: 'New list' })).toHaveFocus();
    await user.keyboard('{Escape}');
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose a list' })).toHaveFocus();
  });

  it('should not offer a new list when you have 100', async () => {
    const { panel } = await openLists(
      Array.from({ length: 100 }, (_, i) => ({ id: `${i}`, name: `List ${i}` }))
    );
    expect(panel.getByRole('button', { name: 'New list' })).toBeDisabled();
    expect(panel.getByText("You've reached 100 lists.")).toBeVisible();
  });
});
