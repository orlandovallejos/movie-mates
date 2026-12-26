/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';

type Props = {
  picture: React.ReactNode;
  children: string;
  action?: React.ReactNode;
};

/**
 * What a screen shows when it has nothing yet: a picture of what to do, one line that says it, and at most one
 * button.
 *
 * @param props - The `picture` (hidden from screen readers, which hear the line), the line as `children`, and the
 *   `action`, a Button.
 * @returns The three, centered in a column.
 * @example
 * <EmptyState picture={<Drawing />} action={<Button>Browse titles</Button>}>
 *   Tap the heart on anything you&apos;d like to watch.
 * </EmptyState>
 */
const EmptyState = ({ picture, children, action }: Props) => (
  <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 py-section text-center">
    <div aria-hidden="true">{picture}</div>
    <p className="text-lg text-foreground">{children}</p>
    {action}
  </div>
);

EmptyState.defaultProps = {
  action: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default EmptyState;
