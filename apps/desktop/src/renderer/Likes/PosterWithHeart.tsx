/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import HeartToggle from '../common/HeartToggle';

type Props = {
  item: MovieItem;
  liked: boolean;
  onToggle: (liked: boolean) => void;
};

/**
 * One title in a grid: its poster, as wide as its column, with the heart in the corner, and its name and year
 * below. The heart is next to the link, not inside it, so a click on it never opens the page.
 *
 * @param props - The title (`item`), whether it's `liked`, and `onToggle`, called with the new value when its heart
 *   is clicked.
 * @returns A list item, for inside a `<ul>`.
 * @example
 * <PosterWithHeart item={dune} liked onToggle={() => remove(dune.id)} />
 */
const PosterWithHeart = ({ item, liked, onToggle }: Props) => (
  <li className="relative min-w-0">
    {/* M6 makes this a router link to the title's page. A design has no page to open. */}
    <a
      href={`#${item.id}`}
      className="block rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <img
        src={imageHelper.getPosterImage(item.posterPath)}
        alt=""
        className="aspect-2/3 w-full rounded-md object-cover"
      />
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
      className="absolute top-2 right-2"
    />
  </li>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PosterWithHeart;
