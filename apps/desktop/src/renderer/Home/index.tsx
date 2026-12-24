/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem, mathHelper } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Hero from './Hero';
import Content from './Content';
// Api
import moviesApi from '../../api/Movies';

/**
 * The home screen: a random trending title in the hero, then the trending movies and shows. It asks TMDB for
 * both lists once, when it opens; until they arrive there's no hero and the grids are empty.
 *
 * @returns The screen, with a page heading that only screen readers get.
 * @example
 * <Home /> // in Layout, for any path that isn't a title's
 */
const Home = () => {
  const [movies, setMovies] = React.useState<MovieItem[]>([]);
  const [series, setSeries] = React.useState<MovieItem[]>([]);
  const [heroItem, setHeroItem] = React.useState<MovieItem | null>(null);

  React.useEffect(() => {
    async function getMoviesAndSeries() {
      const dataMovies = await moviesApi.getTopMovies();
      setMovies(dataMovies.results);

      const dataSeries = await moviesApi.getTopSeries();
      setSeries(dataSeries.results);

      const allItems = dataMovies.results.concat(dataSeries.results);
      const randomItem =
        allItems[mathHelper.randomIntFromInterval(0, allItems.length - 1)];
      setHeroItem(randomItem);
    }
    getMoviesAndSeries();
  }, []);

  return (
    <div>
      {/* The page's name, for screen readers only: the hero is a random title, so it can't name the page. */}
      <h1 className="sr-only">Home</h1>
      {heroItem && <Hero movie={heroItem} />}
      <Content movies={movies} series={series} />
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Home;
