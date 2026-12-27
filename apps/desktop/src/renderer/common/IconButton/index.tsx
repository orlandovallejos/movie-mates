/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { LucideIcon } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

type Props = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'children'
> & {
  icon: LucideIcon;
  label: string;
};

/**
 * A round button with only an icon, such as ⋯. It has the page's color, so it also reads over a poster, next to the
 * heart.
 *
 * @param props - The `icon`, the `label` that screen readers say, and anything else a `<button>` takes.
 * @param ref - Set to the `<button>`, so a menu can open next to it.
 * @returns A 36 px disc that takes clicks up to 44 px around it (A11Y-7).
 * @example
 * <IconButton icon={Ellipsis} label="More about Dune" onClick={openMenu} />
 */
const IconButton = React.forwardRef<HTMLButtonElement, Props>(
  ({ className, icon: Icon, label, ...rest }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      className={cn(
        'relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-md outline-offset-2 after:absolute after:-inset-1 focus-visible:outline-2 focus-visible:outline-ring',
        className
      )}
      // eslint-disable-next-line react/jsx-props-no-spreading -- a menu's trigger passes its props through here
      {...rest}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  )
);
IconButton.displayName = 'IconButton';

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default IconButton;
