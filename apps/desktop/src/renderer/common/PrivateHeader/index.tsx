/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { ChevronLeft } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import PrivateBadge from '../PrivateBadge';

type Props = {
  action?: React.ReactNode;
  back?: string;
  badge: string;
  count?: string;
  filters?: React.ReactNode;
  title: string;
  onBack?: () => void;
};

/**
 * The top of a private screen: its name, who can see it and how many titles it has. Likes and your own lists use
 * it, and a shared match list never does, so nobody has to wonder which one they're on (principle 2).
 *
 * @param props - The `title`; the `badge`, the line that says it's private; the `count`, if any ("48 Likes"); the
 *   `filters` and the `action` (a button or a menu) at the right; and `back`, the name of the screen before this
 *   one, with `onBack` for a click on it.
 * @param ref - Set to the heading, so a screen can give it the focus.
 * @returns The header. On a phone, the action goes next to Back, over the title.
 * @example
 * <PrivateHeader title="Likes" badge="Only you can see your Likes" count="48 Likes" />
 */
const PrivateHeader = React.forwardRef<HTMLHeadingElement, Props>(
  ({ action, back, badge, count, filters, title, onBack }, ref) => (
    <header className="mb-6 flex flex-wrap items-center gap-4 @2xl:items-end">
      {back && (
        <div className="order-1 flex-1 @2xl:w-full @2xl:flex-none">
          <button
            type="button"
            onClick={onBack}
            className="-ml-1 inline-flex cursor-pointer items-center gap-1 rounded-sm py-2 pr-2 text-base text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
            {back}
          </button>
        </div>
      )}
      <div className="order-3 w-full min-w-0 @2xl:order-2 @2xl:w-auto @2xl:flex-1">
        <h1
          ref={ref}
          // It can get the focus from code, but isn't a stop for Tab.
          tabIndex={-1}
          className="mb-3 text-2xl font-semibold wrap-break-word text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
        >
          {title}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <PrivateBadge>{badge}</PrivateBadge>
          {count && (
            <span className="text-sm text-muted-foreground">{count}</span>
          )}
        </div>
      </div>
      {filters && (
        <div className="order-4 flex w-full flex-wrap gap-2 @2xl:order-3 @2xl:w-auto">
          {filters}
        </div>
      )}
      {/* Last for Tab, as on a wide screen. Only its place changes on a narrow one. */}
      {action && <div className="order-2 @2xl:order-4">{action}</div>}
    </header>
  )
);
PrivateHeader.displayName = 'PrivateHeader';
PrivateHeader.defaultProps = {
  action: undefined,
  back: undefined,
  count: undefined,
  filters: undefined,
  onBack: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PrivateHeader;
