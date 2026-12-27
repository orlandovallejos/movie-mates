/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import ListNameDialog from './ListNameDialog';

/**
 * Opens the dialog, with "Watch later" as another list.
 *
 * @param name - The list's current name, for a rename.
 * @returns The two callbacks, as mocks, and the field.
 * @example
 * const { onSave, field } = open('Marvel');
 */
const open = (name?: string) => {
  const callbacks = { onSave: jest.fn(), onClose: jest.fn() };
  render(
    <ListNameDialog
      name={name}
      taken={['Watch later']}
      onSave={callbacks.onSave}
      onClose={callbacks.onClose}
    />
  );
  return { ...callbacks, field: screen.getByLabelText('Name') };
};

describe('<ListNameDialog />', () => {
  it('should create a list, without the spaces around its name', () => {
    const { field, onSave } = open();
    fireEvent.change(field, { target: { value: '  Marvel ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(onSave).toHaveBeenCalledWith('Marvel');
  });

  it('should open a rename with the name selected', () => {
    const { field } = open('Marvel');
    expect(field).toHaveFocus();
    const { selectionStart, selectionEnd } = field as HTMLInputElement;
    expect([selectionStart, selectionEnd]).toEqual([0, 'Marvel'.length]);
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });

  it('should not take an empty name', () => {
    const { field } = open();
    fireEvent.change(field, { target: { value: '   ' } });
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();
  });

  it('should not take the name of another list, whatever its capitals', () => {
    const { field, onSave } = open();
    fireEvent.change(field, { target: { value: 'watch LATER' } });
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription(
      'You already have a list with this name.'
    );
    fireEvent.submit(field);
    expect(onSave).not.toHaveBeenCalled();
  });

  it('should close with Cancel and with Esc', () => {
    const { field, onClose } = open();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
