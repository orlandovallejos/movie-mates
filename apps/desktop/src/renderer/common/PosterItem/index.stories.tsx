/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import PosterItem from './index';

const meta = preview.meta({
  component: PosterItem,
  args: {
    id: '1',
    // Drawn for the stories, and served from .storybook/public (see preview.ts).
    url: '/poster.svg',
    title: 'The Last Sunset',
    voteAverage: 7.8,
    releaseDate: '2024-05-15',
    baseUrl: '/movie',
  },
  decorators: [
    // The poster is a link, so it needs a router around it.
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
});

/** Hover it: the poster lifts, and glows in the two colors read from its image. */
export const Default = meta.story();

/** TMDB has no poster for some titles. */
export const NoPoster = meta.story({ args: { url: '' } });

/** A title that doesn't fit on one line. */
export const LongTitle = meta.story({
  args: {
    title:
      'The Extremely Long and Winding Story of the Last Sunset over the Hills',
  },
});
