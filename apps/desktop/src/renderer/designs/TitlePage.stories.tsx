/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { SaveStatus } from '../common/HeartToggle';
import Message from './Message';
import sampleTitles, { SAMPLE_OVERVIEW } from './sampleTitles';
import ScreenFrame, { Size } from './ScreenFrame';
import TitlePage from './TitlePage';

const [TITLE] = sampleTitles(1);

type Props = { size: Size; startLiked: boolean; startStatus: SaveStatus };

/**
 * The title page in the app's frame, with a heart that remembers while the story is open.
 *
 * @param props - The frame's `size`, and the heart's first state: `startLiked` and `startStatus`.
 * @returns The whole window; after a failed save, also the message with Try again.
 * @example
 * <TitlePageInApp size="phone" startLiked={false} startStatus="failed" />
 */
const TitlePageInApp = ({ size, startLiked, startStatus }: Props) => {
  const [liked, setLiked] = React.useState(startLiked);
  const [status, setStatus] = React.useState(startStatus);

  /**
   * Keeps the new value. In a story, a save always works.
   *
   * @param next - Whether the title is now liked.
   * @example
   * save(true); // a full heart, and no message
   */
  const save = (next: boolean) => {
    setLiked(next);
    setStatus('idle');
  };

  return (
    <ScreenFrame
      size={size}
      current="Home"
      message={
        status === 'failed' && (
          <Message error action="Try again" onAction={() => save(!liked)}>
            Couldn&apos;t save your Like.
          </Message>
        )
      }
    >
      <TitlePage
        item={TITLE}
        overview={SAMPLE_OVERVIEW}
        liked={liked}
        status={status}
        onToggle={save}
      />
    </ScreenFrame>
  );
};

const meta = preview.meta({
  component: TitlePageInApp,
  args: { size: 'desktop', startLiked: false, startStatus: 'idle' },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});

/** Like is the one blue button; adding to a list and the trailer are quieter. */
export const Desktop = meta.story();

/** A title you like, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web', startLiked: true },
  globals: { viewport: { value: 'web' } },
});

/** Like takes the whole width, within reach of a thumb. */
export const Phone = meta.story({
  args: { size: 'phone' },
  globals: { viewport: { value: 'phone' } },
});

/** The save failed: the heart is empty again and marked, and the message offers Try again. */
export const Failed = meta.story({ args: { startStatus: 'failed' } });
