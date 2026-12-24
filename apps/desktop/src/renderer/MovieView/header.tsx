/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Vibrant } from 'node-vibrant/browser';
import { CirclePlay } from 'lucide-react';
import {
  MovieViewItem,
  contrastHelper,
  dateHelper,
  imageHelper,
} from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import { cn } from '../lib/utils';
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
const FALLBACK_TOKEN = '--color-poster-fallback';
const FALLBACK_TINT = `var(${FALLBACK_TOKEN})`;

// How much of the tint covers the backdrop: the `/90` in bg-(--poster-tint)/90. Change both together.
const TINT_OPACITY = 0.9;

// The text colors to pick from. In each theme one of the two is light and the other dark, so there's
// always one of each, and both come from the tokens.
const TEXT_COLORS = [
  { token: '--color-foreground', className: 'text-foreground' },
  { token: '--color-background', className: 'text-background' },
];

/**
 * Reads a color token's value in the current theme, as the stylesheet gives it.
 *
 * @param token - The token's CSS variable.
 * @returns Its hex color, or an empty string when the page has no such variable.
 * @example
 * readToken('--color-foreground'); // '#f5f5f5' in the dark theme
 */
const readToken = (token: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(token).trim();

/**
 * Picks the text color for a tint. The backdrop shows through the tint, so the text has to reach 4.5:1
 * whatever part of the image is behind it (A11Y-3).
 *
 * @param tint - The poster's color in hex, or FALLBACK_TINT.
 * @returns The text color's token class, or `undefined` when neither color can be read on this tint (or the
 *   tokens can't be read): the header then needs a dark layer.
 * @example
 * textClassOn('#fcdc4c'); // 'text-background' in the dark theme: dark text on yellow
 */
const textClassOn = (tint: string) => {
  const colors = TEXT_COLORS.map(({ token }) => readToken(token));
  const tintColor = tint === FALLBACK_TINT ? readToken(FALLBACK_TOKEN) : tint;
  if ([tintColor, ...colors].includes('')) {
    return undefined;
  }
  const best = contrastHelper.pickReadable({
    colors,
    background: contrastHelper.withOpacity(tintColor, TINT_OPACITY),
  });
  return best && TEXT_COLORS[colors.indexOf(best)].className;
};

type Props = {
  movie: MovieViewItem;
  trailerKey?: string;
};

/**
 * The top of a title's page: the backdrop, tinted with the poster's color, under the poster, the title,
 * the tagline, the release date, the rating, the trailer button and the overview. The text is light or dark,
 * whichever reads on the tint; on a tint where neither does, a dark layer goes under it (A11Y-3).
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
  const textClass = textClassOn(tint);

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
        // `isolate` keeps the dark layer's -z-10 inside: over the tint, under the poster and the text.
        className={cn(
          'relative isolate flex bg-(--poster-tint)/90 px-8 pt-20 pb-8',
          textClass ?? 'text-overlay-foreground'
        )}
      >
        {/* The scrim every text over an image can use: white on it is at least 5.7:1, whatever is behind
            (tested in packages/tokens). */}
        {!textClass && (
          <div
            data-slot="tint-scrim"
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-overlay"
          />
        )}
        <img
          src={imageHelper.getPosterImage(movie.poster_path)}
          alt={movie.title}
          className="h-98 rounded-lg"
        />
        <div className="flex-1 px-8 pt-8">
          {/* #231 fixes the heading levels. */}
          <h1 className="mb-2 text-2xl font-semibold">{movie.title}</h1>
          <h4 className="text-base font-semibold">{movie.tagline}</h4>
          <h5 className="mt-6 text-sm font-semibold">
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
                    className="aspect-video w-full rounded-md"
                  />
                </DialogContent>
              </Dialog>
            )}
          </div>
          <h2 className="text-xl font-semibold">Overview</h2>
          <p className="mt-2 text-base">{movie.overview}</p>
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
