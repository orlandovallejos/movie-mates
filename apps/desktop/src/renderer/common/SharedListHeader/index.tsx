/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Users } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Avatar from '../Avatar';
import BackButton from '../BackButton';

type Props = {
  action?: React.ReactNode;
  count: string;
  filters?: React.ReactNode;
  name: string;
  you: string;
  onBack: () => void;
};

/**
 * The top of a list you share with one person: both of you, "You and Sam", and who sees it. It has nothing in common
 * with PrivateHeader on purpose, so you never take one for the other (principle 2).
 *
 * @param props - The other person's `name` and yours (`you`), for the photos; the `count` ("12 matches · 3 new"); the
 *   `action` at the right, the `filters` under it, and `onBack`, which goes to Matches.
 * @param ref - Set to the heading, so a screen can give it the focus.
 * @returns The header.
 * @example
 * <SharedListHeader you="Alex" name="Sam" count="12 matches" onBack={goBack} />
 */
const SharedListHeader = React.forwardRef<HTMLHeadingElement, Props>(
  ({ action, count, filters, name, you, onBack }, ref) => (
    <header className="mb-6 flex flex-col gap-4">
      <div>
        <BackButton onClick={onBack}>Matches</BackButton>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex">
          <Avatar name={you} />
          <Avatar name={name} className="-ml-3 ring-2 ring-background" />
        </div>
        <div className="min-w-0 flex-1">
          <h1
            ref={ref}
            tabIndex={-1}
            className="text-2xl font-semibold wrap-break-word text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            You and {name}
          </h1>
          <p className="text-sm text-muted-foreground">{count}</p>
        </div>
        {action && (
          <div className="grid w-full @2xl:block @2xl:w-auto">{action}</div>
        )}
      </div>
      <p className="flex items-center gap-2 text-sm text-foreground">
        <Users aria-hidden="true" className="size-4 shrink-0" />
        Only you and {name} see this list
      </p>
      {filters && <div className="flex flex-wrap gap-2">{filters}</div>}
    </header>
  )
);
SharedListHeader.displayName = 'SharedListHeader';
SharedListHeader.defaultProps = { action: undefined, filters: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default SharedListHeader;
