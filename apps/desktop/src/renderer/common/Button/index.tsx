/* eslint-disable react/jsx-props-no-spreading -- a Button takes everything a <button> does, and passes it on */
/*
 * shadcn/ui's Button (new-york style, shadcn 4.24), copied with `npx shadcn add button --dry-run --view` and
 * changed to keep our look (#131). What we changed from shadcn's copy:
 *
 * - Variants: ours (`primary`, `secondary`, `outlined`) instead of shadcn's six, and no `size` prop. Each
 *   variant has one size today. Add a size, or shadcn's `destructive` or `ghost`, when a screen needs it.
 * - `forwardRef`: shadcn's copy takes `ref` as a normal prop, which only works from React 19 (#99). Without it, a
 *   dialog couldn't give the focus back to the button that opened it.
 * - `type="button"` by default, so a Button inside a form doesn't submit it by surprise.
 * - Our focus ring, the one every control has (ADR 5, A11Y-4), instead of shadcn's `focus-visible:ring-[3px]`.
 * - Labels can wrap (no `whitespace-nowrap` or `shrink-0`), so large text fits a narrow window (A11Y-6).
 * - A disabled button still catches clicks (no `pointer-events-none`), so they don't reach what's behind it.
 * - `transition-opacity` instead of `transition-all`: the opacity is all that changes on hover.
 * - No `aria-invalid:*` classes (a button has no wrong value to show), and no `data-variant` or `data-size`
 *   (nothing reads them).
 *
 * The file is ours now (ADR 5). To compare with a newer shadcn version, run
 * `npx shadcn add button --dry-run --view` in apps/desktop.
 */
/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

/*
 * The button's looks, one per variant. An icon is just a child: `gap-2` spaces it from the label, and the
 * `[&_svg…]` classes size it, unless it has a `size-*` class of its own. Sizes are on the 4 px grid: `py-3` and
 * `text-base`'s 24 px line make a 48 px button.
 */
const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm font-regular outline-offset-2 transition-opacity duration-normal focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // The one main action on a screen.
        primary:
          'bg-primary px-12 py-3 text-base text-primary-foreground hover:opacity-90',
        // A quieter action over an image: the image shows through, blurred.
        secondary:
          'px-12 py-3 text-base text-overlay-foreground backdrop-blur-xs backdrop-contrast-80 hover:opacity-90',
        // A small action inside content. It takes the color of the text around it.
        outlined:
          "border border-current px-3 py-1 text-xs [&_svg:not([class*='size-'])]:size-6 [&>span]:mt-1",
      },
    },
    defaultVariants: {
      variant: 'primary',
    },
  }
);

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    // Its default is below, in the function. React 19 (#99) drops the `defaultProps` this rule asks for.
    // eslint-disable-next-line react/require-default-props
    asChild?: boolean;
  };

/**
 * The app's button, in one of three looks. With `asChild`, it gives its look to its child instead of drawing a
 * `<button>`: for a link that looks like a button (`disabled` does nothing to a link). It passes its `ref` on, so a Radix trigger
 * (`<DialogTrigger asChild>`) can give focus back to it when its dialog closes.
 *
 * @param props - The variant (`primary` by default, `secondary` or `outlined`), `asChild`, plus anything a
 *   `<button>` takes: `onClick`, `disabled`, `className`, the label (and an icon) as children.
 * @param ref - Set to the `<button>`, or to the child with `asChild`.
 * @returns A `<button type="button">`, or the child with the button's look.
 * @example
 * <Button variant="secondary" onClick={addToWatchlist}>Watchlist</Button>
 * <Button asChild><Link to="/likes">See your Likes</Link></Button> // an <a> that looks like a button
 */
const Button = React.forwardRef<HTMLButtonElement, Props>(
  ({ variant, className, asChild = false, type, ...rest }, ref) => {
    const Comp = asChild ? Slot.Root : 'button';

    return (
      <Comp
        ref={ref}
        data-slot="button"
        // A child may not be a button (a link has no such `type`), so it only gets one that was asked for.
        type={asChild ? type : (type ?? 'button')}
        className={cn(buttonVariants({ variant }), className)}
        {...rest}
      />
    );
  }
);
Button.displayName = 'Button';

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export { buttonVariants };
export default Button;
