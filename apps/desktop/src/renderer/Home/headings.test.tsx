/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import moviesApi from '../../api/Movies';
import Home from './index';

// Unlike index.test.tsx, this renders the real children: the outline is made of all their headings.
jest.mock('../../api/Movies');
jest.mock('node-vibrant/browser', () => ({ Vibrant: jest.fn() }));

const item = {
  id: '1',
  backdropPath: '/backdrop.jpg',
  posterPath: '',
  title: 'A movie',
  voteAverage: 7,
  releaseDate: '2021-04-19',
};

describe('<Home /> headings', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should have one h1 for the page, and an h2 for the hero and each section', async () => {
    jest.mocked(moviesApi.getTopMovies).mockResolvedValue({ results: [item] });
    jest.mocked(moviesApi.getTopSeries).mockResolvedValue({ results: [] });
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { name: 'A movie', level: 2 });
    expect(screen.getAllByRole('heading', { level: 1 })).toEqual([
      screen.getByRole('heading', { name: 'Home' }),
    ]);
    expect(screen.getAllByRole('heading', { level: 2 })).toEqual([
      screen.getByRole('heading', { name: 'A movie' }),
      screen.getByRole('heading', { name: 'Trending movies' }),
      screen.getByRole('heading', { name: 'Trending TV Shows' }),
    ]);
    // Nothing deeper, so no level is skipped.
    expect(screen.getAllByRole('heading')).toHaveLength(4);
  });
});
