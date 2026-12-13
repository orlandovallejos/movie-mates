/* eslint-disable react/jsx-props-no-spreading -- a Button takes everything a <button> does, and passes it on */
/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

/*
 * The button's looks, one per variant. #131 swaps the inside for shadcn's Button, keeping this
 * `variant` prop, so the places that use it don't change.
 *
 * Preflight is off until #129, so the browser's border, background, padding and text color are reset
 * here. The focus ring is the one every control uses (ADR 5, A11Y-4). Sizes are on the 4 px
 * grid: `py-3` and `text-base`'s 24 px line make a 48 px button (it was 46 px).
 */
const buttonVariants = cva(
  'cursor-pointer rounded-sm border-0 font-regular outline-offset-2 transition-opacity duration-normal focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-50',
  {
    variants: {
      variant: {
        // The one main action on a screen.
        primary:
          'bg-primary px-12 py-3 text-base text-primary-foreground hover:opacity-90',
        // A quieter action over an image: the image shows through, blurred.
        secondary:
          'bg-transparent px-12 py-3 text-base text-overlay-foreground backdrop-blur-xs backdrop-contrast-80 hover:opacity-90',
        // A small action inside content. It takes the color of the text around it.
        outlined:
          'flex items-center border border-solid border-current bg-transparent px-3 py-1 text-xs text-inherit [&_svg]:size-6 [&>span]:mt-1',
      },
    },
    defaultVariants: {
      variant: 'primary',
    },
  }
);

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

/**
 * A button in one of three looks. A `className` from the caller wins over the button's own classes. It
 * passes its `ref` to the `<button>`, so a Radix trigger (`<DialogTrigger asChild>`) can give focus back to
 * it when its dialog closes.
 *
 * @param props - The variant (`primary` by default, `secondary` or `outlined`), plus anything a
 *   `<button>` takes: `onClick`, `disabled`, `className`, the label as children.
 * @param ref - Set to the `<button>` element.
 * @returns A `<button type="button">`.
 * @example
 * <Button variant="secondary" onClick={addToWatchlist}>Watchlist</Button>
 */
const Button = React.forwardRef<HTMLButtonElement, Props>(
  ({ variant, className, type = 'button', ...rest }, ref) => (
    <button
      ref={ref}
      // The default is "button", so a Button inside a form doesn't submit it by surprise.
      // eslint-disable-next-line react/button-has-type
      type={type}
      className={cn(buttonVariants({ variant }), className)}
      {...rest}
    />
  )
);
Button.displayName = 'Button';

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export { buttonVariants };
export default Button;
