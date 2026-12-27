/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { MovieItem } from '@movie-mates/core';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Message from '../designs/Message';
import sampleTitles from '../designs/sampleTitles';
import ScreenFrame, { Size } from '../designs/ScreenFrame';
import Likes from './index';

type Props = { count: number; size: Size };

/**
 * The Likes screen in the app's frame, with Likes that live as long as the story: a heart removes its title, and
 * Undo puts it back in its place.
 *
 * @param props - The frame's `size`, and how many Likes to start with (`count`).
 * @returns The whole window.
 * @example
 * <LikesInApp size="phone" count={48} />
 */
const LikesInApp = ({ size, count }: Props) => {
  const [items, setItems] = React.useState(() => sampleTitles(count));
  const [before, setBefore] = React.useState<MovieItem[]>();

  return (
    <ScreenFrame
      size={size}
      current="Likes"
      message={
        before && (
          <Message
            action="Undo"
            onAction={() => {
              setItems(before);
              setBefore(undefined);
            }}
          >
            Removed from your Likes.
          </Message>
        )
      }
    >
      <Likes
        items={items}
        listCount={size === 'phone' ? 5 : undefined}
        onBrowse={fn()}
        onUnlike={({ id }) => {
          setBefore(items);
          setItems(items.filter((item) => item.id !== id));
        }}
      />
    </ScreenFrame>
  );
};

const meta = preview.meta({
  component: LikesInApp,
  args: { size: 'desktop', count: 48 },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});

/** The window's bar and the sidebar around it. Click a heart to remove a title. */
export const Desktop = meta.story();

/** The same, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web' },
  globals: { viewport: { value: 'web' } },
});

/** Three posters a row, and tabs instead of the sidebar. Your lists has no tab, so it opens from here. */
export const Phone = meta.story({
  args: { size: 'phone' },
  globals: { viewport: { value: 'phone' } },
});

/** No Likes yet: what to do, in one line. The privacy cue is already there. */
export const EmptyDesktop = meta.story({ args: { count: 0 } });

/** The same, in a laptop's browser. */
export const EmptyWeb = meta.story({
  args: { size: 'web', count: 0 },
  globals: { viewport: { value: 'web' } },
});

/** The same, on the phone. */
export const EmptyPhone = meta.story({
  args: { size: 'phone', count: 0 },
  globals: { viewport: { value: 'phone' } },
});

/** A click on a filled heart: the title leaves at once, the count goes down, and Undo brings it back. */
export const Removed = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getAllByRole('button', { name: /^Like Night Shift/ })[0]
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('Removed');
    await expect(canvas.getByText('47 Likes')).toBeVisible();
  },
});

/** The same, on the phone: the message sits over the tab bar. */
export const RemovedPhone = meta.story({
  args: { size: 'phone' },
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getAllByRole('button', { name: /^Like Night Shift/ })[0]
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('Removed');
  },
});

/** The end of the first 20: Show more adds 30. */
export const ShowMore = meta.story({
  play: async ({ canvas }) => {
    canvas
      .getByRole('button', { name: 'Show more' })
      .scrollIntoView({ block: 'end' });
  },
});
