/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fn } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import Button from '../Button';
import FilterButton from '../FilterButton';
import SharedListHeader from './index';

const meta = preview.meta({
  component: SharedListHeader,
  args: {
    you: 'Alex',
    name: 'Sam',
    count: '12 matches · 3 new',
    onBack: fn(),
    action: <Button size="compact">Pick one for us</Button>,
    filters: <FilterButton>All types</FilterButton>,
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

/** Two people and who sees it: nothing here looks like a private list. */
export const Default = meta.story();

/** Without matches there's nothing to pick or filter. */
export const NoMatches = meta.story({
  args: { action: undefined, count: '0 matches', filters: undefined },
});
