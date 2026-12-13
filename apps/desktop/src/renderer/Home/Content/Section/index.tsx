/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import PosterItem from '../../../common/PosterItem';

type Props = {
  items: MovieItem[];
  baseUrl: string;
};

/**
 * A grid of posters that wraps onto new rows, with the space shared around them.
 *
 * @param props - The titles to show (`items`) and the page they open (`baseUrl`: `movie` or `serie`).
 * @returns One PosterItem per title.
 * @example
 * <Section items={trendingMovies} baseUrl="movie" />
 */
const Section = (props: Props) => {
  const { items, baseUrl } = props;
  return (
    <div className="flex flex-wrap justify-around bg-background">
      {items.map((item) => {
        return (
          <PosterItem
            key={item.id}
            id={item.id}
            url={item.posterPath}
            title={item.title}
            voteAverage={item.voteAverage}
            releaseDate={item.releaseDate}
            baseUrl={baseUrl}
          />
        );
      })}
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Section;
