/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Button from '../../common/Button';

type Props = {
  movie: MovieItem;
};

/**
 * The top of Home: one trending title's backdrop, fading into the page, with its name and buttons.
 *
 * @param props - The `movie` (or show) to feature.
 * @returns The hero banner.
 * @example
 * <Hero movie={randomTrendingTitle} />
 */
const Hero = (props: Props) => {
  const { movie } = props;

  return (
    <div
      // The backdrop is the title's own image, known only at runtime, so it's an inline style (ADR 5).
      style={{
        backgroundImage: `url(${imageHelper.getBackdropImage(
          movie.backdropPath
        )})`,
      }}
      className="relative h-hero bg-background bg-cover bg-center bg-no-repeat"
    >
      {/* The backdrop fades into the page's background over its bottom third. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-background to-transparent to-35%"
      />
      <div className="absolute bottom-25 left-12.5 flex min-w-87.5 flex-col">
        <span className="mb-5 text-4xl font-semibold text-overlay-foreground">
          {movie.title}
        </span>
        <div className="flex gap-2.5">
          <Button variant="primary">Trailer</Button>
          <Button variant="secondary">Watchlist</Button>
        </div>
      </div>
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Hero;
