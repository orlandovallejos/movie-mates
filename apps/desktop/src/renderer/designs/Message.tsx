/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { TriangleAlert } from 'lucide-react';

type Props = {
  action?: string;
  children: string;
  error?: boolean;
  onAction?: () => void;
};

/**
 * Only for stories: how a message looks, with its one action, if any. The real one is Toast (M6), which also makes it go
 * away after 5 seconds.
 *
 * @param props - The text (`children`), the name of its `action`, `onAction`, and whether it's an `error`, which
 *   adds a warning sign.
 * @returns The message, announced to screen readers without taking the focus.
 * @example
 * <Message action="Undo" onAction={putBack}>Removed from your Likes.</Message>
 */
const Message = ({ action, children, error, onAction }: Props) => (
  <div
    role="status"
    className="pointer-events-auto flex items-center gap-4 rounded-md bg-foreground px-4 py-3 text-sm text-background shadow-lg"
  >
    {error && <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />}
    <span>{children}</span>
    {action && (
      <button
        type="button"
        onClick={onAction}
        className="cursor-pointer rounded-sm font-semibold underline underline-offset-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-background"
      >
        {action}
      </button>
    )}
  </div>
);

Message.defaultProps = {
  action: undefined,
  error: false,
  onAction: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Message;
