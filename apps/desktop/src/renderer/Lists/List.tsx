/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Clapperboard, Plus } from 'lucide-react';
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
 * The design of one of your own lists (#133). No route opens it yet: M6 gives it a saved list.
 */

const FILTERS = ['Movies and TV shows', 'Sort: Date added'];

type Props = {
  items: MovieItem[];
  likedIds: string[];
  menu: React.ReactNode;
  name: string;
  suggestions: MovieItem[];
  suggestionsFrom: string;
  onAdd: (item: MovieItem) => void;
  onBack: () => void;
  onBrowse: () => void;
  onToggleLike: (item: MovieItem) => void;
  renderPosterMenu?: (item: MovieItem) => React.ReactNode;
};

/**
 * One of your own lists: its name, that only you can see it, and its titles. The heart on each is the title's own
 * Like, which has nothing to do with the list. An empty list shows suggestions to start from.
 *
 * @param props - The list's `name` and its titles (`items`); `likedIds`, the ids of the titles you like, with
 *   `onToggleLike`; the list's `menu` (Rename, Delete) and `renderPosterMenu`, for the ⋯ on a poster, which the
 *   phone doesn't have (a long press opens it there); `suggestions` for an empty list, `suggestionsFrom`, the line
 *   that says why these, and `onAdd`; and `onBack` and `onBrowse`.
 * @returns The screen, without the sidebar or the tab bar around it.
 * @example
 * <List name="Sunday films" items={titles} likedIds={['3']} menu={<ListMenu />} … />
 */
const List = ({
  items,
  likedIds,
  menu,
  name,
  suggestions,
  suggestionsFrom,
  onAdd,
  onBack,
  onBrowse,
  onToggleLike,
  renderPosterMenu,
}: Props) => {
  const isEmpty = items.length === 0;
  const heading = React.useRef<HTMLHeadingElement>(null);
  const isFocusLost = useLostFocus();

  // The first title that comes in, or the last one that leaves, takes with it the button that was used.
  React.useEffect(() => {
    if (isFocusLost()) heading.current?.focus();
  }, [isEmpty, isFocusLost]);

  return (
    <div className="@container">
      <div className="px-4 pt-4 pb-8 @2xl:px-page">
        <PrivateHeader
          ref={heading}
          title={name}
          badge="Only you can see this list"
          count={
            isEmpty
              ? 'No titles yet'
              : `${items.length} ${items.length === 1 ? 'title' : 'titles'}`
          }
          back="Your lists"
          onBack={onBack}
          filters={
            !isEmpty &&
            FILTERS.map((label) => (
              <FilterButton key={label}>{label}</FilterButton>
            ))
          }
          action={menu}
        />
        {isEmpty ? (
          <>
            <EmptyState
              picture={
                // A poster on its way into the list. M6 makes it drop.
                <div className="relative w-56 pt-8">
                  <div className="grid grid-cols-4 gap-2 rounded-lg border border-dashed border-input p-3">
                    {[0, 1, 2, 3].map((place) => (
                      <span
                        key={place}
                        className="aspect-2/3 rounded-sm bg-secondary"
                      />
                    ))}
                  </div>
                  <span className="absolute top-0 left-3 flex h-20 w-14 -rotate-12 items-center justify-center rounded-sm bg-muted-foreground text-background shadow-lg">
                    <Clapperboard className="size-6" />
                  </span>
                </div>
              }
              action={
                <Button variant="quiet" onClick={onBrowse}>
                  Browse titles
                </Button>
              }
            >
              Nothing here yet.
            </EmptyState>
            {suggestions.length > 0 && (
              <section aria-labelledby="suggestions">
                <h2
                  id="suggestions"
                  className="text-xl font-semibold text-foreground"
                >
                  Suggestions
                </h2>
                <p className="mb-6 text-sm text-muted-foreground">
                  {suggestionsFrom}
                </p>
                <PosterGrid items={suggestions}>
                  {(item) => (
                    <PosterWithHeart
                      key={item.id}
                      item={item}
                      liked={likedIds.includes(item.id)}
                      onToggle={() => onToggleLike(item)}
                      action={
                        <Button
                          variant="quiet"
                          className="w-full px-3 py-2 text-sm"
                          onClick={() => onAdd(item)}
                        >
                          <Plus aria-hidden="true" />
                          Add<span className="sr-only"> {item.title}</span>
                        </Button>
                      }
                    />
                  )}
                </PosterGrid>
              </section>
            )}
          </>
        ) : (
          <PosterGrid items={items}>
            {(item) => (
              <PosterWithHeart
                key={item.id}
                item={item}
                liked={likedIds.includes(item.id)}
                onToggle={() => onToggleLike(item)}
                menu={renderPosterMenu?.(item)}
              />
            )}
          </PosterGrid>
        )}
      </div>
    </div>
  );
};

List.defaultProps = { renderPosterMenu: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default List;
