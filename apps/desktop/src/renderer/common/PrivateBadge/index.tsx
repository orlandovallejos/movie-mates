/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Lock } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

type Props = {
  children: string;
  className?: string;
};

/**
 * The cue that a screen is private: a lock and one short line, the same on your Likes and on your own lists
 * (principle 2). It's plain text, not a tooltip, so everyone reads it, also on a phone.
 *
 * @param props - The line, as `children`, and a `className` that wins over its own.
 * @returns A small line with a lock in front.
 * @example
 * <PrivateBadge>Only you can see your Likes</PrivateBadge>
 */
const PrivateBadge = ({ children, className }: Props) => (
  <p
    className={cn(
      'inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground',
      className
    )}
  >
    <Lock aria-hidden="true" className="size-4 shrink-0" />
    {children}
  </p>
);

PrivateBadge.defaultProps = {
  className: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PrivateBadge;
