/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { userEvent } from 'storybook/test';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import Message from '../designs/Message';
import sampleTitles from '../designs/sampleTitles';
import ScreenFrame, { type Size } from '../designs/ScreenFrame';
import SharedList from './SharedList';

const FACTS = ['Movie · 1 h 46', 'TV · 2 seasons', 'Movie · 2 h 10'];
// Without the type, so it fits under a small poster.
const PHONE_FACTS = ['1 h 46', '2 seasons', '2 h 10'];
const DAYS = ['Nov 14', 'Nov 2', 'Oct 20'];

type Props = { count: number; size: Size };

/**
 * The list you share with Sam in the app's frame, with changes that live as long as the story.
 *
 * @param props - The frame's `size`, and how many matches there are (`count`).
 * @returns The whole window.
 * @example
 * <SharedListInApp size="desktop" count={12} />
 */
const SharedListInApp = ({ count, size }: Props) => {
  const [items, setItems] = React.useState(() => sampleTitles(count));
  const [unliked, setUnliked] = React.useState<{
    before: MovieItem[];
    title: string;
  }>();
  const facts = size === 'phone' ? PHONE_FACTS : FACTS;
  const watched = sampleTitles(count + 3).slice(count);
  // One you watched and don't like any more: it stays, with an empty heart.
  const [unlikedIds, setUnlikedIds] = React.useState([`${count + 2}`]);

  return (
    <ScreenFrame
      size={size}
      current="Matches"
      message={
        unliked && (
          <Message
            action="Undo"
            onAction={() => {
              setItems(unliked.before);
              setUnliked(undefined);
            }}
          >
            {`Removed ${unliked.title} from your Likes and your matches.`}
          </Message>
        )
      }
    >
      <SharedList
        you="Alex"
        name="Sam"
        matches={items.map((item) => ({
          item,
          facts: `${item.releaseDate.substring(0, 4)} · ${facts[Number(item.id) % 3]}`,
          isNew: Number(item.id) <= 3,
        }))}
        watched={
          count === 0
            ? []
            : watched.map((item, index) => ({
                item,
                facts: `Watched ${DAYS[index]}`,
                liked: !unlikedIds.includes(item.id),
              }))
        }
        onBack={() => {}}
        onBrowse={() => {}}
        onPick={() => {}}
        onToggleLike={({ id, title }) => {
          if (watched.some((item) => item.id === id)) {
            setUnlikedIds(
              unlikedIds.includes(id)
                ? unlikedIds.filter((other) => other !== id)
                : [...unlikedIds, id]
            );
            return;
          }
          setUnliked({ before: items, title });
          setItems(items.filter((item) => item.id !== id));
        }}
      />
    </ScreenFrame>
  );
};

const meta = preview.meta({
  component: SharedListInApp,
  args: { size: 'desktop', count: 12 },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});
const phone = {
  args: { size: 'phone' as const },
  globals: { viewport: { value: 'phone' } },
};

/** Both of you at the top, and who sees it. New matches say so. */
export const Desktop = meta.story();

/** The same, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web' },
  globals: { viewport: { value: 'web' } },
});

/** The same, on the phone. */
export const Phone = meta.story(phone);

/** The titles you watched, under the matches, closed until you open them. One lost your Like, and stays. */
export const Watched = meta.story({
  args: { count: 1 },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Watched together (3)' })
    );
  },
});

/** Unliking takes the match away for both, so Undo is right there. */
export const Unliked = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Like Night Shift' })
    );
  },
});

/** You just connected. It says what happens next, never how much the other person likes. */
export const NoMatches = meta.story({ args: { count: 0 } });

/** The same, on the phone. */
export const NoMatchesPhone = meta.story({
  ...phone,
  args: { size: 'phone', count: 0 },
});
