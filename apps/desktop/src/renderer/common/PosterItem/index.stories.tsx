/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { expect, userEvent } from 'storybook/test';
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

/** Reached with the Tab key: the focus ring every control has, around the poster. */
export const Focused = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
  },
});

/** TMDB has no poster for some titles: a plain tile shows the title instead, the same size as a poster. */
export const NoPoster = meta.story({ args: { url: '' } });

/** A very long title is cut to fit the tile, and is still whole below it. */
export const NoPosterLongTitle = meta.story({
  args: {
    url: '',
    title:
      'The Extremely Long and Winding Story of the Last Sunset over the Hills, and of Everyone Who Climbed Up There to Watch It Go Down One More Time',
  },
});

/** A title that doesn't fit on one line. */
export const LongTitle = meta.story({
  args: {
    title:
      'The Extremely Long and Winding Story of the Last Sunset over the Hills',
  },
});
