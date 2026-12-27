/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Ellipsis } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import Button from '../Button';
import IconButton from '../IconButton';
import ConnectionCard from './index';

const meta = preview.meta({
  component: ConnectionCard,
  args: {
    name: 'Sam',
    title: 'Sam',
    detail: 'Connected since March · 12 matches',
    href: '#sam',
    children: (
      <IconButton
        icon={Ellipsis}
        label="More about Sam"
        className="bg-transparent shadow-none"
      />
    ),
  },
  decorators: [
    (Story) => (
      <ul className="@container max-w-3xl rounded-lg border border-border bg-card">
        <Story />
      </ul>
    ),
  ],
});

/** Someone you're connected to. The name opens your shared list. */
export const Connected = meta.story();

/** You muted them. Only you see it. */
export const Muted = meta.story({ args: { isMuted: true } });

/** An invite for you: two answers with the same weight. */
export const Received = meta.story({
  args: {
    title: 'Sam wants to find things to watch with you',
    detail: 'Works until Nov 17',
    href: undefined,
    wraps: true,
    children: (
      <>
        <Button variant="quiet">Accept</Button>
        <Button variant="quiet">Decline</Button>
      </>
    ),
  },
});

/** An invite you sent. It never says whether it was opened or declined. */
export const Sent = meta.story({
  args: {
    name: undefined,
    title: 'Until Nov 17',
    detail: 'Made Nov 10 · …/7Kp2xQ9m',
    href: undefined,
    wraps: true,
    children: (
      <>
        <Button variant="quiet">Copy link</Button>
        <Button variant="quiet">Revoke</Button>
      </>
    ),
  },
});
