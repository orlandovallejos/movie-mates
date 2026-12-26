/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Vibrant } from 'node-vibrant/browser';
import { Link } from 'react-router-dom';
import { Calendar, Star } from 'lucide-react';
import { imageHelper } from '@movie-mates/core';
/*
 * The two colors the hover glow is drawn with, read from the poster at runtime (node-vibrant). They
 * can't be classes, so they're CSS variables on the poster, which its classes read (ADR 5). Until a
 * poster's colors are known, or when they can't be read, the theme's `poster-fallback` color is used.
 */
const FALLBACK_TINT = 'var(--color-poster-fallback)';

type Props = {
  id: string;
  url: string;
  title: string;
  voteAverage: number;
  releaseDate: string;
  baseUrl: string;
};

/**
 * A title in a grid: its poster, name, rating and year. The whole poster opens the title's page: it lifts and
 * glows in its own colors on hover, and shows the focus ring when reached with the keyboard. A title with no
 * poster gets a plain tile with its name, the same size as a poster.
 *
 * @param props - The title's TMDB `id`, poster `url` (a path, empty when it has none), `title`,
 *   `voteAverage`, `releaseDate` (`YYYY-MM-DD`) and the `baseUrl` of its page (`/movie` or `/serie`).
 * @returns The poster card.
 * @example
 * <PosterItem id="550" url="/poster.jpg" title="Fight Club" voteAverage={8.4}
 *   releaseDate="1999-10-15" baseUrl="/movie" />
 */
const PosterItem = (props: Props) => {
  const { id, url, title, voteAverage, releaseDate, baseUrl } = props;
  const [tint, setTint] = React.useState(FALLBACK_TINT);
  const [tintDark, setTintDark] = React.useState(FALLBACK_TINT);

  /**
   * Reads the poster's vibrant and dark vibrant colors for the hover glow.
   *
   * @param imageURL - The poster's path, as TMDB gives it.
   * @returns Resolves once both colors are set, to the poster's or to the fallback.
   * @example
   * await setTints('/poster.jpg'); // tint '#d9a23b', tintDark '#5a3d12'
   */
  const setTints = async (imageURL: string) => {
    try {
      const palette = await new Vibrant(
        imageHelper.getPosterImage(imageURL)
      ).getPalette();

      setTint(palette.Vibrant?.hex || FALLBACK_TINT);
      setTintDark(palette.DarkVibrant?.hex || FALLBACK_TINT);
    } catch {
      // Reading the pixels needs the image server to allow it (CORS). The poster
      // still shows, so keep the fallback tint.
      setTint(FALLBACK_TINT);
      setTintDark(FALLBACK_TINT);
    }
  };

  React.useEffect(() => {
    if (url) {
      setTints(url);
    }
  }, [url]);

  return (
    // 248 px wide, padding included (Preflight makes every box `border-box`).
    <div className="h-auto w-62 overflow-hidden px-2 py-4">
      {/* The link is wider than the poster, so the poster draws the focus ring for it (`group`). The ring's color
          is always set: `transition` would fade it in from the text color. */}
      <Link to={`${baseUrl}/${id}`} className="group flex outline-none">
        <div
          // Runtime colors (above), read by the hover classes as --poster-tint and --poster-tint-dark.
          style={
            {
              '--poster-tint': tint,
              '--poster-tint-dark': tintDark,
            } as React.CSSProperties
          }
          className="m-auto h-77 w-52 rounded-md outline-offset-2 outline-ring transition duration-normal group-focus-visible:outline-2 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:bg-linear-to-r hover:from-(--poster-tint) hover:to-(--poster-tint-dark) hover:shadow-lg hover:shadow-(color:--poster-tint-dark)/50"
        >
          {url ? (
            <img
              src={imageHelper.getPosterImage(url)}
              alt={title}
              className="m-1 h-75 w-50 rounded-md"
            />
          ) : (
            // The same box as the image, so the grid stays even. Its text also names the link, as the
            // image's alt text does. The whole title is below, so a very long one can be cut here.
            <div className="m-1 flex h-75 w-50 items-center rounded-md bg-secondary p-4 text-center text-secondary-foreground">
              <span className="line-clamp-6 w-full text-lg font-semibold wrap-break-word">
                {title}
              </span>
            </div>
          )}
        </div>
      </Link>
      <div className="mx-5 mt-3">
        <span className="text-xs text-foreground">{title}</span>
      </div>
      <div className="mx-5 my-1 flex justify-between text-muted-foreground">
        <div className="flex items-center">
          <Star
            className="mr-1"
            size="1em"
            fill="currentColor"
            aria-hidden="true"
          />
          <span className="mt-1 text-xs">{voteAverage}</span>
        </div>
        <div className="flex items-center">
          <Calendar className="mr-1" size="1em" aria-hidden="true" />
          <span className="mt-1 text-xs">{releaseDate.substring(0, 4)}</span>
        </div>
      </div>
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PosterItem;
