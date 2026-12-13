/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Vibrant } from 'node-vibrant/browser';
import { CirclePlay } from 'lucide-react';
import { MovieViewItem, dateHelper, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Button from '../common/Button';
import RatingRing from '../common/RatingRing';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../common/Dialog';

/*
 * The poster's vibrant color (node-vibrant), read at runtime, tints the header. It can't be a class, so it's
 * the --poster-tint CSS variable, as in PosterItem (ADR 5). Until it's known, or when it can't be read, the
 * theme's `poster-fallback` color is used.
 */
const FALLBACK_TINT = 'var(--color-poster-fallback)';

type Props = {
  movie: MovieViewItem;
  trailerKey?: string;
};

/**
 * The top of a title's page: the backdrop, tinted with the poster's color, under the poster, the title,
 * the tagline, the release date, the rating, the trailer button and the overview.
 *
 * @param props - The `movie` (or show) and its YouTube `trailerKey`, empty when it has no trailer.
 * @returns The header; Play trailer opens the trailer in a dialog.
 * @example
 * <Header movie={movie} trailerKey="dQw4w9WgXcQ" />
 */
const Header = (props: Props) => {
  /* PROPS -------------------------*/
  const { movie, trailerKey } = props;
  /* STATE -------------------------*/
  const [tint, setTint] = React.useState(FALLBACK_TINT);

  /* METHODS -------------------------*/
  /**
   * Reads the poster's vibrant color for the tint.
   *
   * @param imageURL - The poster's path, as TMDB gives it.
   * @returns Resolves once the tint is set, to the poster's color or to the fallback.
   * @example
   * await calculateTint('/poster.jpg'); // tint '#3fa34d'
   */
  const calculateTint = async (imageURL: string) => {
    try {
      const palette = await new Vibrant(
        imageHelper.getPosterImage(imageURL)
      ).getPalette();

      setTint(palette.Vibrant?.hex || FALLBACK_TINT);
    } catch {
      // Reading the pixels needs the image server to allow it (CORS): use the fallback tint.
      setTint(FALLBACK_TINT);
    }
  };

  /* EFFECTS -------------------------*/
  React.useEffect(() => {
    calculateTint(movie.poster_path);
  }, [movie.poster_path]);

  /* RENDER -------------------------*/
  // The text keeps the browser's color (black) on the tint, as before. Making it follow the tint is #236 (A11Y-3).
  return (
    <div
      // The backdrop is the title's own image, known only at runtime, so it's an inline style (#127).
      style={{
        backgroundImage: `url(${imageHelper.getBackdropImage(
          movie.backdrop_path
        )})`,
      }}
      className="relative bg-background bg-cover bg-top bg-no-repeat"
    >
      <div
        // Runtime color (above), read by bg-(--poster-tint)/90.
        style={{ '--poster-tint': tint } as React.CSSProperties}
        className="flex bg-(--poster-tint)/90 px-8 pt-20 pb-8"
      >
        <img
          src={imageHelper.getPosterImage(movie.poster_path)}
          alt={movie.title}
          className="h-98 rounded-lg"
        />
        <div className="flex-1 px-8 pt-8">
          {/* The browser's heading margins are reset until Preflight is on (#129); #231 fixes the levels. */}
          <h1 className="mt-0 mb-2 text-2xl font-semibold">{movie.title}</h1>
          <h4 className="m-0 text-base font-semibold">{movie.tagline}</h4>
          <h5 className="mt-6 mb-0 text-sm font-semibold">
            {dateHelper.getFormattedDate(movie.release_date)}
          </h5>
          <div className="my-6 flex items-center gap-3">
            {/* A dark disc behind the ring, so it reads on any tint. */}
            <div className="inline-flex rounded-full bg-background/80 p-1">
              <RatingRing value={movie.vote_average} />
            </div>
            {trailerKey && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outlined">
                    <CirclePlay size="1em" aria-hidden="true" />
                    <span>Play trailer</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <DialogHeader>
                    <DialogTitle>Trailer for {movie.title}</DialogTitle>
                  </DialogHeader>
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${trailerKey}`}
                    title={`Trailer for ${movie.title}, on YouTube`}
                    // The features the player may use. `autoplay=true` and `web-share` were in the old list, but the
                    // first isn't valid syntax and Electron's Chromium doesn't know the second: both logged warnings.
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full rounded-md border-0"
                  />
                </DialogContent>
              </Dialog>
            )}
          </div>
          <h2 className="m-0 text-xl font-semibold">Overview</h2>
          <p className="mt-2 mb-0 text-base">{movie.overview}</p>
        </div>
      </div>
    </div>
  );
};

Header.defaultProps = {
  trailerKey: '',
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Header;
