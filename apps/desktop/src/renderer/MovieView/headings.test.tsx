/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import moviesApi from '../../api/Movies';
import MovieView from './index';

// Unlike index.test.tsx, this renders the real children: the outline is made of all their headings.
jest.mock('../../api/Movies');
jest.mock('node-vibrant/browser', () => ({ Vibrant: jest.fn() }));

describe('<MovieView /> headings', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should have the title as the only h1, then Overview as an h2', async () => {
    jest.mocked(moviesApi.getMovie).mockResolvedValue({
      title: 'A movie',
      tagline: 'A tagline',
      overview: 'An overview',
      release_date: '2018-05-15T12:00:00',
      vote_average: 7,
      original_language: 'en',
    } as never);
    jest.mocked(moviesApi.getMovieTrailer).mockResolvedValue('');
    render(
      <MemoryRouter initialEntries={['/movie/1']}>
        <Routes>
          <Route path="/movie/:movieId" element={<MovieView />} />
        </Routes>
      </MemoryRouter>
    );

    const title = await screen.findByRole('heading', {
      name: 'A movie',
      level: 1,
    });
    // The tagline and the release date are on screen, but they aren't headings: they start no section.
    expect(screen.getByText('A tagline')).toBeVisible();
    expect(screen.getByText('5/15/2018')).toBeVisible();
    expect(screen.getAllByRole('heading')).toEqual([
      title,
      screen.getByRole('heading', { name: 'Overview', level: 2 }),
    ]);
  });
});
