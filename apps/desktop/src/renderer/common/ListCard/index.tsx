/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem, imageHelper } from '@movie-mates/core';

// The collage shows the first four posters (LIST-3).
const TILES = [0, 1, 2, 3];

type Props = {
  count: number;
  href: string;
  name: string;
  titles: MovieItem[];
};

/**
 * One of your own lists: its first four posters, its name and how many titles it has. The whole card is one link,
 * so there is one thing to click and one stop for Tab.
 *
 * @param props - The list's `name`, how many titles it has (`count`), its first `titles`, newest first, and `href`,
 *   the address of the list.
 * @returns A list item, for inside a `<ul>`. A place with no title is a plain tile.
 * @example
 * <ListCard name="Sunday films" count={9} titles={newest} href="#sunday-films" />
 */
const ListCard = ({ count, href, name, titles }: Props) => (
  <li className="min-w-0">
    <a
      href={href}
      className="flex h-full flex-col gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground outline-offset-2 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="grid grid-cols-4 gap-1" aria-hidden="true">
        {TILES.map((place) => {
          const poster = titles[place]?.posterPath;
          return poster ? (
            <img
              key={place}
              src={imageHelper.getPosterImage(poster)}
              alt=""
              className="aspect-2/3 w-full rounded-sm object-cover"
            />
          ) : (
            <span key={place} className="aspect-2/3 rounded-sm bg-secondary" />
          );
        })}
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-base font-semibold wrap-break-word">
          {name}
        </span>
        <span className="block text-sm text-muted-foreground">
          {count === 0 && 'No titles yet'}
          {count > 0 && `${count} ${count === 1 ? 'title' : 'titles'}`}
        </span>
      </span>
    </a>
  </li>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ListCard;
