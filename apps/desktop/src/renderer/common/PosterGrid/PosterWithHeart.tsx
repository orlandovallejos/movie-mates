/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem, imageHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import HeartToggle from '../HeartToggle';

type Props = {
  action?: React.ReactNode;
  facts?: string;
  isNew?: boolean;
  item: MovieItem;
  liked: boolean;
  menu?: React.ReactNode;
  onToggle: (liked: boolean) => void;
};

/**
 * One title in a grid: its poster, as wide as its column, with the heart in the corner, and its name and year
 * below. The heart is next to the link, not inside it, so a click on it never opens the page.
 *
 * @param props - The title (`item`), whether it's `liked`, and `onToggle`, called with the new value when its heart
 *   is clicked; its `menu`, a button for the other corner, if any; an `action` below it, if any; the `facts`
 *   under its name, the year unless you say otherwise; and whether it's a new match (`isNew`).
 * @returns A list item, for inside a `<ul>`.
 * @example
 * <PosterWithHeart item={dune} liked onToggle={() => remove(dune.id)} />
 */
const PosterWithHeart = ({
  action,
  facts,
  isNew,
  item,
  liked,
  menu,
  onToggle,
}: Props) => (
  <li className="group/poster relative min-w-0">
    {/* M6 makes this a router link to the title's page. A design has no page to open. */}
    <a
      href={`#${item.id}`}
      className="block rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="relative block">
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
        {isNew && (
          <span className="absolute bottom-2 left-2 rounded-sm bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
            New
          </span>
        )}
      </span>
      <span className="mt-2 block truncate text-sm text-foreground">
        {item.title}
      </span>
      <span className="block text-sm text-muted-foreground">
        {facts ?? item.releaseDate.substring(0, 4)}
      </span>
    </a>
    <HeartToggle
      title={item.title}
      liked={liked}
      onToggle={onToggle}
      className="absolute top-2 right-2"
    />
    {menu && <div className="absolute top-2 left-2">{menu}</div>}
    {action && <div className="mt-2">{action}</div>}
  </li>
);

PosterWithHeart.defaultProps = {
  action: undefined,
  facts: undefined,
  isNew: false,
  menu: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PosterWithHeart;
