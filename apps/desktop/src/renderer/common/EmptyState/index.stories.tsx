import React from 'react';
import { Search } from 'lucide-react';
import preview from '#storybook/preview';
import Button from '../Button';
import EmptyState from './index';

const meta = preview.meta({
  component: EmptyState,
  // Elements, which the Controls panel can't edit.
  argTypes: { picture: { control: false }, action: { control: false } },
  args: {
    picture: <Search className="size-12 text-muted-foreground" />,
    children: 'No titles match your search.',
  },
});

/** Says what happened, when there's nothing to press. */
export const WithoutAction = meta.story();

/** Says what to do next, with the one button that does it. */
export const WithAction = meta.story({
  args: { action: <Button>Browse titles</Button> },
});
