/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { ChevronDown, Clapperboard, Heart, Pointer } from 'lucide-react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import PrivateBadge from '../common/PrivateBadge';
import PosterWithHeart from './PosterWithHeart';

/*
 * The design of the Likes screen (#132). No route opens it yet: M6 gives it the saved Likes. Its layout follows
 * the width it gets, not the window's (`@container`), because the sidebar takes part of the window.
 */

// Decision 18: 20 titles, then 30 more with each Show more.
const FIRST_PAGE = 20;
const NEXT_PAGE = 30;

// The two filters, as they look closed. FilterDropdown (M5) makes them work.
const FILTERS = ['Movies and TV shows', 'Sort: Date liked'];

type Props = {
  items: MovieItem[];
  onUnlike: (item: MovieItem) => void;
  onBrowse: () => void;
};

/**
 * Your Likes: how many there are, that only you can see them, and a grid of their posters that scrolls down. With
 * no Likes yet, it shows how to get the first one.
 *
 * @param props - The liked titles (`items`), newest first; `onUnlike`, called with the title whose heart was
 *   clicked; and `onBrowse`, for the empty screen's button.
 * @returns The screen, without the sidebar or the tab bar around it.
 * @example
 * <Likes items={likes} onUnlike={remove} onBrowse={goHome} />
 */
const Likes = ({ items, onUnlike, onBrowse }: Props) => {
  const [shown, setShown] = React.useState(FIRST_PAGE);
  const grid = React.useRef<HTMLUListElement>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  // What gets the focus once the grid has drawn again: the heart or the poster (its link) at this place.
  const focusNext = React.useRef<{
    on: '[aria-pressed]' | 'a';
    index: number;
  }>();
  const isEmpty = items.length === 0;

  // A click here can remove the very button that was clicked, and the keyboard's place with it. After an unlike, the
  // heart that took its place gets the focus, or the last one, or the heading when there are no Likes left. After
  // Show more, the first of the new posters does.
  React.useEffect(() => {
    if (!focusNext.current) return;
    const { on, index } = focusNext.current;
    const targets = grid.current?.querySelectorAll<HTMLElement>(on) ?? [];
    const target = targets[Math.min(index, targets.length - 1)];
    (target ?? heading.current)?.focus();
    focusNext.current = undefined;
  }, [items, shown]);

  return (
    <div className="@container">
      <div className="px-4 py-8 @2xl:px-page">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1
              ref={heading}
              // It can get the focus from the code above, but isn't a stop for Tab.
              tabIndex={-1}
              className="mb-3 text-2xl font-semibold text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Likes
            </h1>
            <div className="flex flex-wrap items-center gap-3">
              <PrivateBadge>Only you can see your Likes</PrivateBadge>
              {!isEmpty && (
                <span className="text-sm text-muted-foreground">
                  {items.length} {items.length === 1 ? 'Like' : 'Likes'}
                </span>
              )}
            </div>
          </div>
          {!isEmpty && (
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((label) => (
                <button
                  key={label}
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-input px-3 py-2 text-sm text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {label}
                  <ChevronDown aria-hidden="true" className="size-4" />
                </button>
              ))}
            </div>
          )}
        </header>
        {isEmpty ? (
          <EmptyState
            picture={
              // Drawn, not a HeartToggle: a button nobody can press shouldn't be in the page.
              <div className="relative w-36">
                <div className="flex aspect-2/3 items-center justify-center rounded-md bg-secondary text-muted-foreground">
                  <Clapperboard className="size-12" />
                </div>
                <span className="absolute top-2 right-2 inline-flex size-9 items-center justify-center rounded-full bg-background text-liked shadow-md">
                  <Heart className="size-5 fill-current" />
                </span>
                <Pointer className="absolute top-9 -right-3 size-8 fill-background text-foreground" />
              </div>
            }
            action={
              <Button onClick={onBrowse} className="w-full @2xl:w-auto">
                Browse titles
              </Button>
            }
          >
            Tap the heart on anything you&apos;d like to watch.
          </EmptyState>
        ) : (
          <>
            <ul
              ref={grid}
              className="grid grid-cols-3 gap-x-3 gap-y-6 @2xl:grid-cols-4 @2xl:gap-x-gutter @4xl:grid-cols-6"
            >
              {items.slice(0, shown).map((item, index) => (
                <PosterWithHeart
                  key={item.id}
                  item={item}
                  liked
                  onToggle={() => {
                    focusNext.current = { on: '[aria-pressed]', index };
                    onUnlike(item);
                  }}
                />
              ))}
            </ul>
            {items.length > shown && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    focusNext.current = { on: 'a', index: shown };
                    setShown(shown + NEXT_PAGE);
                  }}
                  className="cursor-pointer rounded-sm border border-input px-6 py-3 text-base text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Show more
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Likes;
