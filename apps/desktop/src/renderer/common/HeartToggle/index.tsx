/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { CircleAlert, Heart } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';
import { buttonVariants } from '../Button';

/*
 * Not on Radix's Toggle: a `<button>` with `aria-pressed` is all it would add, and the heart never keeps its own
 * state. The screen owns `liked`, because a failed save has to empty the heart again (LIKE-3).
 */

// The states a save goes through. `idle` is a heart with nothing going on.
export type SaveStatus = 'idle' | 'saving' | 'failed';

type Props = {
  title: string;
  liked: boolean;
  onToggle: (liked: boolean) => void;
  status?: SaveStatus;
  variant?: 'icon' | 'button';
  disabled?: boolean;
  onDisabledClick?: () => void;
  className?: string;
};

/**
 * The heart that likes or unlikes a title. It fills as soon as `liked` is true, also while the save is still
 * running, and a click during a save still counts (LIKE-1). When a save fails, the screen puts `liked` back to
 * what it was and sets `status="failed"`: the heart gets a small mark, and the screen shows the message (LIKE-3).
 *
 * @param props - The `title` it likes, whether it's `liked`, and `onToggle`, called with the new value; the save's
 *   `status` (`idle` by default); the `variant`: `icon`, a disc for the corner of a poster (the default), or
 *   `button`, the main button of the hero and the title page; `disabled`, while offline, when a click calls
 *   `onDisabledClick` instead of `onToggle`; and a `className` that wins over its own.
 * @returns A toggle button: `aria-pressed` says whether the title is liked.
 * @example
 * <HeartToggle title="Dune" liked={false} onToggle={setLiked} /> // "Like Dune", not pressed
 */
const HeartToggle = ({
  title,
  liked,
  onToggle,
  status,
  variant,
  disabled,
  onDisabledClick,
  className,
}: Props) => {
  const isIcon = variant === 'icon';

  /**
   * Asks for the opposite of what's shown or, while disabled, for the reason to be said.
   *
   * @example
   * handleClick(); // onToggle(true) when the title isn't liked
   */
  const handleClick = () => {
    if (disabled) {
      onDisabledClick?.();
    } else {
      onToggle(!liked);
    }
  };

  return (
    <button
      type="button"
      // On a poster the label stays "Like Dune" and aria-pressed says the rest: changing both would read as
      // "Unlike Dune, pressed". The button variant has its own text.
      aria-label={isIcon ? `Like ${title}` : undefined}
      aria-pressed={liked}
      aria-busy={status === 'saving'}
      // Not `disabled`, which would swallow the click: offline, a tap repeats the banner's message (LIKE-3).
      aria-disabled={disabled}
      onClick={handleClick}
      className={cn(
        isIcon
          ? // The disc has the page's color, not a see-through one, so the heart reads on any poster in both
            // themes. `after:` makes the target 44 px around a 36 px disc (A11Y-7).
            'relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-md outline-offset-2 after:absolute after:-inset-1 focus-visible:outline-2 focus-visible:outline-ring'
          : cn(buttonVariants({ variant: 'primary' }), 'px-8'),
        'group/heart',
        // An outline, not a border, so the size stays the same. The focus ring takes its place.
        disabled &&
          'outline-1 -outline-offset-1 outline-input outline-dashed cursor-default focus-visible:outline-offset-2 focus-visible:outline-solid bg-card text-muted-foreground shadow-none hover:opacity-100',
        className
      )}
    >
      <span className="relative inline-flex">
        <Heart
          aria-hidden="true"
          // Pressing shrinks the heart and letting go springs it back: the "pop", and none with reduced motion.
          className={cn(
            'size-5 transition-transform duration-fast group-active/heart:scale-75 motion-reduce:transition-none motion-reduce:group-active/heart:scale-100',
            liked && 'fill-current',
            // On the blue button, rose would be hard to see: there the heart keeps the label's color.
            liked && isIcon && !disabled && 'text-liked'
          )}
        />
        {status === 'saving' && (
          // An arc around the heart. With reduced motion it stays still, and still says "in progress".
          <svg
            data-slot="heart-saving"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className={cn(
              'absolute animate-spin motion-reduce:animate-none',
              // Along the edge of the disc; tighter on the button, so it doesn't touch the label.
              isIcon ? '-inset-2 size-9' : '-inset-1 size-7'
            )}
          >
            <circle
              cx="18"
              cy="18"
              r="16.5"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="30 74"
              className="stroke-current"
            />
          </svg>
        )}
        {status === 'failed' && (
          <CircleAlert
            data-slot="heart-failed"
            aria-hidden="true"
            className={cn(
              'absolute -top-1.5 -right-1.5 size-3.5 rounded-full',
              isIcon
                ? 'bg-background text-destructive'
                : 'bg-primary text-primary-foreground'
            )}
          />
        )}
      </span>
      {!isIcon && (
        // Both words take the same place, so the button doesn't grow and push its neighbors when it's liked.
        <span className="grid">
          <span className={cn('col-start-1 row-start-1', liked && 'invisible')}>
            Like
          </span>
          <span
            className={cn('col-start-1 row-start-1', !liked && 'invisible')}
          >
            Liked
          </span>
          <span className="sr-only"> {title}</span>
        </span>
      )}
    </button>
  );
};

HeartToggle.defaultProps = {
  status: 'idle',
  variant: 'icon',
  disabled: false,
  onDisabledClick: undefined,
  className: undefined,
} as Partial<Props>;

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default HeartToggle;
