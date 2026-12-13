/* eslint-disable react/jsx-props-no-spreading */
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
 * here. The focus ring is the one every control uses (ADR 5, A11Y-4). `leading-tight` and `py-3.25` keep
 * the old 46 px height: `text-base` alone would bring a 24 px line height.
 */
const buttonVariants = cva(
  'cursor-pointer rounded-sm border-0 font-regular outline-offset-2 transition-opacity duration-slow focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-50',
  {
    variants: {
      variant: {
        // The one main action on a screen.
        primary:
          'bg-primary px-12.5 py-3.25 text-base leading-tight text-primary-foreground hover:opacity-90',
        // A quieter action over an image: the image shows through, blurred.
        secondary:
          'bg-transparent px-12.5 py-3.25 text-base leading-tight text-overlay-foreground backdrop-blur-xs backdrop-contrast-80 hover:opacity-90',
        // A small action inside content. It takes the color of the text around it.
        outlined:
          'flex items-center border border-solid border-current bg-transparent px-2.5 py-1 text-xs text-inherit [&_svg]:size-5.5 [&>span]:mt-1',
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
 * A button in one of three looks. A `className` from the caller wins over the button's own classes.
 *
 * @param props - The variant (`primary` by default, `secondary` or `outlined`), plus anything a
 *   `<button>` takes: `onClick`, `disabled`, `className`, the label as children.
 * @returns A `<button type="button">`.
 * @example
 * <Button variant="secondary" onClick={addToWatchlist}>Watchlist</Button>
 */
const Button = ({ variant, className, type = 'button', ...rest }: Props) => (
  <button
    // The default is "button", so a Button inside a form doesn't submit it by surprise.
    // eslint-disable-next-line react/button-has-type
    type={type}
    className={cn(buttonVariants({ variant }), className)}
    {...rest}
  />
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export { buttonVariants };
export default Button;
