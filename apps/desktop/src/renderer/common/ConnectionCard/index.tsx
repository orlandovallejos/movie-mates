/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { BellOff } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Avatar from '../Avatar';
import { cn } from '../../lib/utils';

type Props = {
  children: React.ReactNode;
  detail: string;
  href?: string;
  isMuted?: boolean;
  name?: string;
  photo?: string;
  title: string;
  wraps?: boolean;
};

/**
 * One person in Connections: someone you're connected to, an invite for you, or one you sent. It's only for
 * what the two of you may know of each other, a name, a photo and your matches (P4): never put more in `detail`.
 *
 * @param props - The `title` and the `detail` under it; the person's `name` and `photo`, none for an invite nobody has
 *   accepted; `href`, the address of the shared list, if any; whether you muted them (`isMuted`); the buttons, as
 *   `children`; and `wraps`, which puts the buttons on their own line where the `@container`
 *   around the list is narrow, as on the phone.
 * @returns A list item, for inside a `<ul>`.
 * @example
 * <ConnectionCard name="Sam" title="Sam" detail="Connected since March · 12 matches">{menu}</ConnectionCard>
 */
const ConnectionCard = ({
  children,
  detail,
  href,
  isMuted,
  name,
  photo,
  title,
  wraps,
}: Props) => (
  <li
    className={cn(
      'flex items-center gap-4 p-4',
      wraps && 'flex-wrap @2xl:flex-nowrap'
    )}
  >
    <Avatar name={name} photo={photo} />
    <div className="min-w-0 flex-1">
      <p className="flex items-center gap-2 text-base font-semibold text-card-foreground">
        {href ? (
          <a
            href={href}
            className="min-w-0 rounded-sm wrap-break-word outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {title}
          </a>
        ) : (
          <span className="min-w-0 wrap-break-word">{title}</span>
        )}
        {isMuted && (
          <>
            <BellOff
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="sr-only">Muted</span>
          </>
        )}
      </p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
    <div className={cn(wraps && 'grid w-full grid-cols-2 gap-3 @2xl:w-auto')}>
      {children}
    </div>
  </li>
);

ConnectionCard.defaultProps = {
  href: undefined,
  isMuted: false,
  name: undefined,
  photo: undefined,
  wraps: false,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ConnectionCard;
