/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { UserRound } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

type Props = {
  className?: string;
  isLarge?: boolean;
  name?: string;
  photo?: string;
};

/**
 * A person: their photo, or the first letter of their name. It's hidden from screen readers, because the name is
 * always next to it.
 *
 * @param props - Their `name` and the address of their `photo`, if they have one; whether it `isLarge`; and a `className`, to
 *   place it. With no name, it's someone who isn't here yet: an invite nobody has accepted.
 * @returns A circle.
 * @example
 * <Avatar name="Sam" />
 */
const Avatar = ({ className, name, photo, isLarge }: Props) => (
  <span
    aria-hidden="true"
    className={cn(
      'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-semibold text-secondary-foreground',
      isLarge ? 'size-20 text-3xl' : 'size-11 text-lg',
      !name && 'border border-dashed border-input bg-transparent',
      className
    )}
  >
    {photo && <img src={photo} alt="" className="size-full object-cover" />}
    {!photo && name && [...name][0].toUpperCase()}
    {!photo && !name && <UserRound className="size-5" />}
  </span>
);

Avatar.defaultProps = {
  className: undefined,
  name: undefined,
  photo: undefined,
  isLarge: false,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Avatar;
