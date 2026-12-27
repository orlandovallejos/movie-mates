/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fn } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from '../Button';
import FilterButton from '../FilterButton';
import PrivateHeader from './index';

const meta = preview.meta({
  component: PrivateHeader,
  args: {
    title: 'Horror to watch alone',
    badge: 'Only you can see this list',
    count: '12 titles',
    back: 'Your lists',
    onBack: fn(),
    filters: <FilterButton>Sort: Date added</FilterButton>,
    action: (
      <Button variant="quiet" className="px-4 py-2 text-sm">
        Rename
      </Button>
    ),
  },
  argTypes: { filters: { control: false }, action: { control: false } },
  // It follows the width it gets from the screen around it.
  decorators: [
    (Story) => (
      <div className="@container">
        <Story />
      </div>
    ),
  ],
});

/** Everything it can have. */
export const Wide = meta.story();

/** On a phone, the action goes up, next to Back. */
export const Narrow = meta.story({
  decorators: [
    (Story) => (
      <div className="@container w-88">
        <Story />
      </div>
    ),
  ],
});

/** Only what every private screen has: its name and who can see it. */
export const OnlyTitle = meta.story({
  args: {
    title: 'Likes',
    badge: 'Only you can see your Likes',
    count: undefined,
    back: undefined,
    filters: undefined,
    action: undefined,
  },
});
