/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { TriangleAlert } from 'lucide-react';

type Props = {
  children: string;
  action: string;
  onAction: () => void;
  error?: boolean;
};

/**
 * Only for stories: how a message looks, with its one action. The real one is Toast (M6), which also makes it go
 * away after 5 seconds.
 *
 * @param props - The text (`children`), the name of its `action`, `onAction`, and whether it's an `error`, which
 *   adds a warning sign.
 * @returns The message, announced to screen readers without taking the focus.
 * @example
 * <Message action="Undo" onAction={putBack}>Removed from your Likes.</Message>
 */
const Message = ({ children, action, onAction, error }: Props) => (
  <div
    role="status"
    className="pointer-events-auto flex items-center gap-4 rounded-md bg-foreground px-4 py-3 text-sm text-background shadow-lg"
  >
    {error && <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />}
    <span>{children}</span>
    <button
      type="button"
      onClick={onAction}
      className="cursor-pointer rounded-sm font-semibold underline underline-offset-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-background"
    >
      {action}
    </button>
  </div>
);

Message.defaultProps = {
  error: false,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Message;
