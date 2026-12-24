/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Section from './Section';

type Props = {
  movies: MovieItem[];
  series: MovieItem[];
};
/**
 * Home below the hero: the trending movies and the trending shows, each as a heading and a grid.
 *
 * @param props - The trending `movies` and `series`, as TMDB lists them.
 * @returns Both sections.
 * @example
 * <Content movies={trendingMovies} series={trendingSeries} />
 */
const Content = (props: Props) => {
  const { movies, series } = props;

  return (
    // `my-2` stands in for the browser's heading margins, which Preflight removes (#239): 0.67em, 9 px at
    // this size. leading-tight keeps their old height (text-sm alone brings a 20 px line).
    <div className="bg-background py-8">
      <h2 className="my-2 ml-10 text-sm leading-tight font-semibold text-foreground uppercase">
        Trending movies
      </h2>
      <Section items={movies} baseUrl="movie" />
      <h2 className="my-2 ml-10 text-sm leading-tight font-semibold text-foreground uppercase">
        Trending TV Shows
      </h2>
      <Section items={series} baseUrl="serie" />
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Content;
