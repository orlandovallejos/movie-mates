/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import HeartToggle, { SaveStatus } from './index';

type State = {
  name: string;
  liked: boolean;
  status?: SaveStatus;
  disabled?: boolean;
};

const STATES: State[] = [
  { name: 'Not liked', liked: false },
  { name: 'Liked', liked: true },
  { name: 'Saving', liked: true, status: 'saving' },
  { name: 'Failed', liked: false, status: 'failed' },
  { name: 'Offline', liked: false, disabled: true },
];

const meta = preview.meta({
  component: HeartToggle,
  args: { title: 'The Last Sunset', liked: false, onToggle: fn() },
  decorators: [
    // Both looks sit over an image in the app, so the heart has to read on one. This is the stories' poster.
    (Story) => (
      <div
        style={{ backgroundImage: 'url(images/w780/poster.svg)' }}
        className="inline-flex rounded-md bg-cover bg-center p-page"
      >
        <Story />
      </div>
    ),
  ],
});

/** On a poster. Screen readers hear "Like The Last Sunset", not pressed. */
export const NotLiked = meta.story();

/** Filled, in the `liked` color. The label stays the same, and the button is now pressed. */
export const Liked = meta.story({ args: { liked: true } });

/** The heart fills before the save ends; a slow save adds an arc. A click still counts. */
export const Saving = meta.story({ args: { liked: true, status: 'saving' } });

/** The save failed: the heart is empty again, with a mark. The screen says so in a message, with Try again. */
export const Failed = meta.story({ args: { status: 'failed' } });

/** Removing a Like failed: it's still liked, so the heart is full again, with the same mark. */
export const FailedUnlike = meta.story({
  args: { liked: true, status: 'failed' },
});

/** Offline, nothing can be saved: dashed. A click only asks the screen to say why (`onDisabledClick`). */
export const Offline = meta.story({ args: { disabled: true } });

/** Offline, a title you already like: still full, so you can see that you do. */
export const OfflineLiked = meta.story({
  args: { liked: true, disabled: true },
});

/** Reached with the Tab key: the focus ring every control has. Space and Enter toggle it. */
export const Focused = meta.story({
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onToggle).toHaveBeenCalledWith(true);
  },
});

/** Click it: a heart that remembers, as the screens will make it. */
export const TryIt = meta.story({
  /**
   * Keeps whether it's liked, as a screen would.
   *
   * @param args - The story's args: the `title` and the `variant`.
   * @returns A heart that fills and empties.
   * @example
   * <Remembering title="Dune" />
   */
  render: function Remembering(args) {
    const [liked, setLiked] = React.useState(false);
    return (
      <HeartToggle
        title={args.title}
        liked={liked}
        onToggle={setLiked}
        variant={args.variant}
      />
    );
  },
});

/** The main button of the hero and the title page. */
export const ButtonNotLiked = meta.story({ args: { variant: 'button' } });

/** As wide as "Like", so the buttons next to it stay where they are. */
export const ButtonLiked = meta.story({
  args: { variant: 'button', liked: true },
  play: async ({ canvas }) => {
    // The hidden "Like" isn't part of the name. Only a real browser knows that, so Jest can't check it.
    await expect(
      canvas.getByRole('button', { name: 'Liked The Last Sunset' })
    ).toBePressed();
  },
});

/** The same arc, around the button's heart. */
export const ButtonSaving = meta.story({
  args: { variant: 'button', liked: true, status: 'saving' },
});

/** The same mark, in the label's color. */
export const ButtonFailed = meta.story({
  args: { variant: 'button', status: 'failed' },
});

/** Offline, on the hero and the title page. */
export const ButtonOffline = meta.story({
  args: { variant: 'button', disabled: true },
});

/** Both looks in every state, side by side: the picture in docs/design/screens. */
export const EveryState = meta.story({
  render: ({ title, onToggle }) => (
    // The negative margin covers the image from the decorator above: here each disc gets a poster of its own.
    <div className="-m-page grid grid-cols-5 gap-gutter bg-background p-page text-sm text-foreground">
      {STATES.map(({ name, liked, status, disabled }) => {
        const heart = { title, liked, status, disabled, onToggle };
        return (
          <div key={name} className="flex flex-col items-start gap-4">
            <span>{name}</span>
            <div className="relative">
              <img
                src="images/w780/poster.svg"
                alt=""
                className="w-32 rounded-md"
              />
              {/* eslint-disable-next-line react/jsx-props-no-spreading -- the same props for both looks */}
              <HeartToggle {...heart} className="absolute top-2 right-2" />
            </div>
            {/* eslint-disable-next-line react/jsx-props-no-spreading -- the same props for both looks */}
            <HeartToggle {...heart} variant="button" />
          </div>
        );
      })}
    </div>
  ),
});
