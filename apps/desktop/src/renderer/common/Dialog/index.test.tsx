/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from './index';

/**
 * A user-event instance that advances Jest's fake timers, which this project turns on for every test.
 *
 * @returns The instance, to click and type with.
 * @example
 * await setupUser().click(screen.getByRole('button', { name: 'Open' }));
 */
const setupUser = () =>
  userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

/**
 * A dialog with a trigger, a title, a description and a field, as a screen would use it.
 *
 * @param props - `showCloseButton` is passed on to DialogContent.
 * @returns The trigger; the dialog shows once it's clicked.
 * @example
 * render(<Example />);
 */
const Example = ({ showCloseButton }: { showCloseButton?: boolean }) => (
  <Dialog>
    <DialogTrigger>Open</DialogTrigger>
    <DialogContent showCloseButton={showCloseButton}>
      <DialogTitle>Rename list</DialogTitle>
      <DialogDescription>Everyone in it sees the new name.</DialogDescription>
      <input aria-label="Name" />
    </DialogContent>
  </Dialog>
);
Example.defaultProps = { showCloseButton: true };

/**
 * Renders the example and opens it with the trigger.
 *
 * @returns The user-event instance, to keep interacting.
 * @example
 * const user = await openExample();
 */
const openExample = async () => {
  const user = setupUser();
  render(<Example />);
  await user.click(screen.getByRole('button', { name: 'Open' }));
  return user;
};

describe('<Dialog />', () => {
  it('should be closed until its trigger is clicked', async () => {
    render(<Example />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await setupUser().click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('should be named by its title and described by its description', async () => {
    await openExample();

    const dialog = screen.getByRole('dialog', { name: 'Rename list' });
    expect(dialog).toHaveAccessibleDescription(
      'Everyone in it sees the new name.'
    );
  });

  it('should move focus inside when it opens', async () => {
    await openExample();

    expect(screen.getByRole('dialog')).toContainElement(
      document.activeElement as HTMLElement
    );
  });

  it('should keep focus inside while Tab moves through it', async () => {
    const user = await openExample();
    const dialog = screen.getByRole('dialog');

    // Two controls inside (the field and Close), so four presses go around twice.
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();

    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it('should close with a click on the scrim around it', async () => {
    const user = await openExample();

    // While it's open, Radix turns off pointer events on the page behind, so clicks land on the scrim.
    await user.click(
      document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close with Escape', async () => {
    const user = await openExample();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close with its close button, and give focus back to the trigger', async () => {
    const user = await openExample();

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });

  it('should leave the close button out when asked', async () => {
    const user = setupUser();
    render(<Example showCloseButton={false} />);

    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('dialog')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Close' })
    ).not.toBeInTheDocument();
  });

  it('should give the focus back to the button of a screen that opened it', async () => {
    /**
     * A screen that opens a dialog with its own state, without a DialogTrigger.
     *
     * @returns The button and the dialog.
     * @example
     * render(<Screen />);
     */
    const Screen = () => {
      const [isOpen, setIsOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setIsOpen(true)}>
            New list
          </button>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent aria-describedby={undefined}>
              <DialogTitle>New list</DialogTitle>
            </DialogContent>
          </Dialog>
        </>
      );
    };
    const user = setupUser();
    render(<Screen />);
    await user.click(screen.getByRole('button', { name: 'New list' }));
    await user.keyboard('{Escape}');
    act(() => jest.runAllTimers());
    expect(screen.getByRole('button', { name: 'New list' })).toHaveFocus();
  });
});
