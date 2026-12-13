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
    // The headings keep the browser's margins until Preflight is on (#129). Their old bold (700) was
    // drawn with the 600 file, the heaviest the app loads, so font-semibold looks the same. leading-tight
    // keeps their old height (text-sm alone brings a 20 px line).
    <div className="bg-background py-7.5">
      <h1 className="ml-10 text-sm leading-tight font-semibold text-foreground uppercase">
        Trending movies
      </h1>
      <Section items={movies} baseUrl="movie" />
      <h1 className="ml-10 text-sm leading-tight font-semibold text-foreground uppercase">
        Trending TV Shows
      </h1>
      <Section items={series} baseUrl="serie" />
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Content;
