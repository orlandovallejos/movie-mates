/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fn } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import sampleTitles from '../../designs/sampleTitles';
import Button from '../Button';
import PosterGrid, { PosterWithHeart } from './index';

const meta = preview.meta({
  component: PosterGrid,
  args: {
    items: sampleTitles(8),
    children: (item) => (
      <PosterWithHeart
        key={item.id}
        item={item}
        liked={item.id === '2'}
        onToggle={fn()}
      />
    ),
  },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="@container">
        <Story />
      </div>
    ),
  ],
});

/** Fewer than 20 titles: no Show more. The Likes screen's stories show it with more. */
export const Default = meta.story();

/** TMDB has no poster for some titles: a tile with the title instead. */
export const NoPoster = meta.story({
  args: {
    items: sampleTitles(4).map((item, i) =>
      i === 1 ? { ...item, posterPath: '' } : item
    ),
  },
});

/** With an action under each title, as in the suggestions of an empty list. */
export const WithAction = meta.story({
  args: {
    items: sampleTitles(4),
    children: (item) => (
      <PosterWithHeart
        key={item.id}
        item={item}
        liked={false}
        onToggle={fn()}
        action={
          <Button variant="quiet" className="w-full">
            Add
          </Button>
        }
      />
    ),
  },
});

/** On a shared list: more facts than the year, and a tag on the new matches. */
export const Matches = meta.story({
  args: {
    items: sampleTitles(4),
    children: (item) => (
      <PosterWithHeart
        key={item.id}
        item={item}
        facts="2024 · Movie · 1 h 46"
        isNew={item.id === '1'}
        liked
        onToggle={fn()}
      />
    ),
  },
});
