/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import DeleteListDialog from './DeleteListDialog';

/**
 * Opens the question for a list called "Marvel".
 *
 * @param count - How many titles it has.
 * @returns The two callbacks, as mocks.
 * @example
 * const { onDelete } = ask(12);
 */
const ask = (count: number) => {
  const callbacks = { onClose: jest.fn(), onDelete: jest.fn() };
  render(
    <DeleteListDialog
      name="Marvel"
      count={count}
      onClose={callbacks.onClose}
      onDelete={callbacks.onDelete}
    />
  );
  return callbacks;
};

describe('<DeleteListDialog />', () => {
  it.each([
    [1, /The list and its title will be deleted/],
    [12, /The list and its 12 titles will be deleted/],
  ])('should say what goes, with %d titles', (count, text) => {
    ask(count);
    expect(
      screen.getByRole('dialog', { name: 'Delete "Marvel"?' })
    ).toHaveAccessibleDescription(text);
  });

  it('should start on Cancel, so Enter deletes nothing', () => {
    const { onClose, onDelete } = ask(12);
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    expect(cancel).toHaveFocus();
    fireEvent.click(cancel);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('should delete', () => {
    const { onDelete } = ask(12);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
