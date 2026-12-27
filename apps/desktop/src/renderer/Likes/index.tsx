/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { ChevronRight, Clapperboard, Heart, List, Pointer } from 'lucide-react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import FilterButton from '../common/FilterButton';
import PosterGrid, { PosterWithHeart } from '../common/PosterGrid';
import PrivateHeader from '../common/PrivateHeader';
// Hooks
import useLostFocus from '../lib/useLostFocus';

/*
 * The design of the Likes screen (#132). No route opens it yet: M6 gives it the saved Likes. Its layout follows
 * the width it gets, not the window's (`@container`), because the sidebar takes part of the window.
 */

const FILTERS = ['Movies and TV shows', 'Sort: Date liked'];

type Props = {
  items: MovieItem[];
  listCount?: number;
  onBrowse: () => void;
  onUnlike: (item: MovieItem) => void;
};

/**
 * Your Likes: how many there are, that only you can see them, and a grid of their posters that scrolls down. With
 * no Likes yet, it shows how to get the first one.
 *
 * @param props - The liked titles (`items`), newest first; `onUnlike`, called with the title whose heart was
 *   clicked; `onBrowse`, for the empty screen's button; and on the phone,
 *   where Your lists has no tab of its own, `listCount`, how many lists you have, which shows the way to them.
 * @returns The screen, without the sidebar or the tab bar around it.
 * @example
 * <Likes items={likes} onUnlike={remove} onBrowse={goHome} />
 */
const Likes = ({ items, listCount, onBrowse, onUnlike }: Props) => {
  const isEmpty = items.length === 0;
  const hasFilters = !isEmpty || listCount !== undefined;
  const heading = React.useRef<HTMLHeadingElement>(null);
  const isFocusLost = useLostFocus();

  // Unliking the last title removes its heart. While there are titles left, PosterGrid gives the focus to the next.
  React.useEffect(() => {
    if (isFocusLost()) heading.current?.focus();
  }, [isEmpty, isFocusLost]);

  return (
    <div className="@container">
      <div className="px-4 py-8 @2xl:px-page">
        <PrivateHeader
          ref={heading}
          title="Likes"
          badge="Only you can see your Likes"
          count={
            isEmpty
              ? undefined
              : `${items.length} ${items.length === 1 ? 'Like' : 'Likes'}`
          }
          filters={
            hasFilters && (
              <>
                {listCount !== undefined && (
                  <a
                    // M9 makes this open the screen. A design has none to open.
                    href="#lists"
                    className="mb-1 flex w-full items-center gap-3 rounded-md border border-border bg-card p-4 text-base text-card-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <List aria-hidden="true" className="size-5" />
                    <span className="flex-1">Your lists</span>
                    <span className="text-sm text-muted-foreground">
                      {listCount} {listCount === 1 ? 'list' : 'lists'}
                    </span>
                    <ChevronRight aria-hidden="true" className="size-5" />
                  </a>
                )}
                {!isEmpty &&
                  FILTERS.map((label) => (
                    <FilterButton key={label}>{label}</FilterButton>
                  ))}
              </>
            )
          }
        />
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
          <PosterGrid items={items}>
            {(item) => (
              <PosterWithHeart
                key={item.id}
                item={item}
                liked
                onToggle={() => onUnlike(item)}
              />
            )}
          </PosterGrid>
        )}
      </div>
    </div>
  );
};

Likes.defaultProps = { listCount: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Likes;
