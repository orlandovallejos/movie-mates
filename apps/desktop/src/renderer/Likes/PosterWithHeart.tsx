/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../lib/utils';
import HeartToggle from '../common/HeartToggle';

type Props = {
  item: MovieItem;
  liked: boolean;
  onToggle: (liked: boolean) => void;
  quiet?: boolean;
};

/**
 * One title in a grid: its poster, as wide as its column, with the heart in the corner, and its name and year
 * below. The heart is next to the link, not inside it, so a click on it never opens the page.
 *
 * @param props - The title (`item`), whether it's `liked`, and `onToggle`, called with the new value when its heart
 *   is clicked. With `quiet`, an empty heart waits for the pointer or the keyboard, so a grid stays calm (HOME-4); a
 *   full one always shows, and so does every heart on a touch screen.
 * @returns A list item, for inside a `<ul>`.
 * @example
 * <PosterWithHeart item={dune} liked onToggle={() => remove(dune.id)} />
 */
const PosterWithHeart = ({ item, liked, onToggle, quiet }: Props) => (
  <li className="group/poster relative min-w-0">
    {/* M6 makes this a router link to the title's page. A design has no page to open. */}
    <a
      href={`#${item.id}`}
      className="block rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
    >
      {item.posterPath ? (
        <img
          src={imageHelper.getPosterImage(item.posterPath)}
          alt=""
          className="aspect-2/3 w-full rounded-md object-cover"
        />
      ) : (
        // TMDB has no poster for some titles: a plain tile with the title, as in PosterItem (#262). The title is
        // read once, from below.
        <span
          aria-hidden="true"
          className="flex aspect-2/3 w-full items-center rounded-md bg-secondary p-3 text-center text-secondary-foreground"
        >
          <span className="line-clamp-4 w-full text-sm font-semibold wrap-break-word">
            {item.title}
          </span>
        </span>
      )}
      <span className="mt-2 block truncate text-sm text-foreground">
        {item.title}
      </span>
      <span className="block text-sm text-muted-foreground">
        {item.releaseDate.substring(0, 4)}
      </span>
    </a>
    <HeartToggle
      title={item.title}
      liked={liked}
      onToggle={onToggle}
      className={cn(
        'absolute top-2 right-2',
        quiet &&
          !liked &&
          'opacity-0 group-focus-within/poster:opacity-100 group-hover/poster:opacity-100 pointer-coarse:opacity-100'
      )}
    />
  </li>
);

PosterWithHeart.defaultProps = {
  quiet: false,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PosterWithHeart;
