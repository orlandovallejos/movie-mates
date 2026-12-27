import { MovieItem } from '@movie-mates/core';

/* Only for stories: made-up titles, so the designs show nobody's real poster and need no network. */

// Drawn for the stories, in .storybook/public/images/w780.
const POSTERS = ['poster', 'night', 'snow', 'garden', 'waves', 'rose'];

const NAMES = [
  'The Last Sunset',
  'Night Shift',
  'First Snow',
  'The Yellow Door',
  'Red Sail',
  'Heartbeat',
  'City Lights Out',
  'A Very Long Way Back to the Lighthouse',
  'Low Tide',
  'The Gardener',
  'North Face',
  'Pink Noise',
];

// What the first title is about.
export const SAMPLE_OVERVIEW =
  'When the sun stops setting over a small harbor town, a lighthouse keeper and a cartographer who can no longer draw set out to find where the night went, and who has been keeping it for themselves.';

/**
 * Makes made-up titles for a grid.
 *
 * @param count - How many.
 * @returns That many titles; the names and the posters repeat, the ids don't.
 * @example
 * sampleTitles(48)[0].title; // 'The Last Sunset'
 */
const sampleTitles = (count: number): MovieItem[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${i + 1}`,
    title: NAMES[i % NAMES.length],
    // Shifted by one each row of names, so a name doesn't always get the same poster.
    posterPath: `/${POSTERS[(i + Math.floor(i / 12)) % POSTERS.length]}.svg`,
    backdropPath: '/backdrop.svg',
    voteAverage: 7.8,
    releaseDate: `${2024 - (i % 9)}-05-15`,
  }));

export default sampleTitles;
