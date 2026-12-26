/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { mathHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

// The ring's geometry, in the SVG's own units (its viewBox), drawn at 64 px (`size-16`), like Joy's large
// CircularProgress it replaces.
const SIZE = 64;
const STROKE_WIDTH = 6;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export type RatingLevel = 'low' | 'medium' | 'high';

// The arc's color for each level: the rating roles, checked at 3:1 on `background`, `card` and the `muted` track (A11Y-2).
const LEVEL_STROKE: Record<RatingLevel, string> = {
  low: 'stroke-rating-low',
  medium: 'stroke-rating-medium',
  high: 'stroke-rating-high',
};

/**
 * Sorts a TMDB vote average into three levels, for the ring's color.
 *
 * @param value - The vote average, from 0 to 10.
 * @returns `high` from 7, `medium` from 4, `low` below.
 * @example
 * ratingLevel(7.8); // 'high'
 */
export const ratingLevel = (value: number): RatingLevel => {
  if (value >= 7) {
    return 'high';
  }
  if (value >= 4) {
    return 'medium';
  }
  return 'low';
};

type Props = {
  value: number;
  className?: string;
};

/**
 * A title's vote average as a number inside a ring that fills up to it. The color says how good it is, but
 * isn't the only cue: the number always shows, and screen readers hear "Rated 7.8 out of 10".
 *
 * @param props - The `value`, a vote average from 0 to 10, and a `className` that wins over its own.
 * @returns The ring with the number in its middle.
 * @example
 * <RatingRing value={7.8} /> // a green ring, 78 % full, around "7.8"
 */
const RatingRing = ({ value, className }: Props) => {
  const clamped = Math.min(Math.max(value, 0), 10);
  const level = ratingLevel(clamped);

  return (
    <div
      data-slot="rating-ring"
      data-level={level}
      className={cn(
        'relative inline-flex size-16 items-center justify-center',
        className
      )}
    >
      {/* Turned a quarter, so the arc starts at the top, like a clock's hand. */}
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 size-16 -rotate-90"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE_WIDTH}
          className="stroke-muted"
        />
        {/* The arc: a dashed circle whose one dash is as long as the rating. With round ends, a 0 would
            still show as a dot, so there's no arc then. */}
        {clamped > 0 && (
          <circle
            data-slot="rating-ring-arc"
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - clamped / 10)}
            className={LEVEL_STROKE[level]}
          />
        )}
      </svg>
      <span className="relative text-sm font-semibold text-foreground">
        <span className="sr-only">Rated </span>
        {mathHelper.getNumerWithNDecimals(clamped, 1)}
        <span className="sr-only"> out of 10</span>
      </span>
    </div>
  );
};

RatingRing.defaultProps = {
  className: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default RatingRing;
