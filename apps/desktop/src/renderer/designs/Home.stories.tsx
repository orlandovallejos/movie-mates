/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { userEvent } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import PosterWithHeart from '../Likes/PosterWithHeart';
import HomeHero from './HomeHero';
import sampleTitles, { SAMPLE_OVERVIEW } from './sampleTitles';
import ScreenFrame, { Size } from './ScreenFrame';

const TITLES = sampleTitles(12);

type Props = { size: Size };

/**
 * Home in the app's frame, with hearts that remember while the story is open. "Night Shift" starts liked. The same
 * title's heart on the hero and in the grid always agree.
 *
 * @param props - The frame's `size`.
 * @returns The whole window.
 * @example
 * <HomeInApp size="phone" />
 */
const HomeInApp = ({ size }: Props) => {
  const [likes, setLikes] = React.useState(['2']);

  /**
   * Makes the function a heart calls for one title.
   *
   * @param id - The title's id.
   * @returns A function that adds the title to the Likes, or takes it out.
   * @example
   * toggle('1')(true); // likes: ['2', '1']
   */
  const toggle = (id: string) => (liked: boolean) =>
    setLikes((all) => (liked ? [...all, id] : all.filter((one) => one !== id)));

  return (
    <ScreenFrame size={size} current="Home">
      <HomeHero
        item={TITLES[0]}
        overview={SAMPLE_OVERVIEW}
        liked={likes.includes(TITLES[0].id)}
        onToggle={toggle(TITLES[0].id)}
      />
      <div className="@container">
        <div className="px-4 py-6 @2xl:px-page">
          <h2 className="mb-4 text-xl font-semibold text-foreground">
            Trending now
          </h2>
          <ul className="grid grid-cols-3 gap-x-3 gap-y-6 @2xl:grid-cols-4 @2xl:gap-x-gutter @4xl:grid-cols-6">
            {TITLES.map((item) => (
              <PosterWithHeart
                key={item.id}
                item={item}
                liked={likes.includes(item.id)}
                onToggle={toggle(item.id)}
                // The phone frame is drawn on a computer, which has a pointer, so it has to say so.
                quiet={size !== 'phone'}
              />
            ))}
          </ul>
        </div>
      </div>
    </ScreenFrame>
  );
};

const meta = preview.meta({
  component: HomeInApp,
  args: { size: 'desktop' },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});

/** Like is the main button. In the grid, an empty heart shows on hover and a full one always. */
export const Desktop = meta.story();

/** The same, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web' },
  globals: { viewport: { value: 'web' } },
});

/** Shorter, without the description, and every heart shows: a phone has no hover. */
export const Phone = meta.story({
  args: { size: 'phone' },
  globals: { viewport: { value: 'phone' } },
});

/** The keyboard on the hero's Like: the ring is white in both themes, to be seen on the dark layer. */
export const HeroFocused = meta.story({
  play: async ({ canvas }) => {
    // The title is also in the grid below, and its heart there has the same name. The hero's comes first.
    canvas.getAllByRole('button', { name: 'Like The Last Sunset' })[0].focus();
    // Forward and back, because the ring only shows after a key.
    await userEvent.tab();
    await userEvent.tab({ shift: true });
  },
});

/** The keyboard on the first poster: its empty heart shows, as on hover. */
export const PosterFocused = meta.story({
  play: async ({ canvas }) => {
    canvas.getByRole('link', { name: /The Last Sunset/ }).focus();
    // The next stop is its heart.
    await userEvent.tab();
  },
});
