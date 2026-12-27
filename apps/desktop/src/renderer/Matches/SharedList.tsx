/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { ChevronDown, Heart } from 'lucide-react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import FilterButton from '../common/FilterButton';
import PosterGrid, { PosterWithHeart } from '../common/PosterGrid';
import SharedListHeader from '../common/SharedListHeader';
import useLostFocus from '../lib/useLostFocus';
import { cn } from '../lib/utils';

/*
 * The design of the list you share with one person (#133). No route opens it yet: M7 gives it the matches.
 */

// Only drawn: FilterDropdown makes them work (M7).
const FILTERS = ['All types', 'All genres', 'Any runtime'];

type Match = { facts: string; isNew?: boolean; item: MovieItem };
// A watched title stays when someone unlikes it (decision 7), so only these can have an empty heart.
type Watched = Match & { liked: boolean };

type Props = {
  matches: Match[];
  name: string;
  watched: Watched[];
  you: string;
  onBack: () => void;
  onBrowse: () => void;
  onPick: () => void;
  onToggleLike: (item: MovieItem) => void;
};

/**
 * The titles that you and one other person both like, newest match first, and under them the ones you watched
 * together. A match is always one of your Likes, so its heart is filled and unliking takes it out of the
 * list. A watched title stays, liked or not.
 *
 * @param props - The other person's `name` and yours (`you`); the `matches` and the `watched` ones, each with the
 *   `facts` under its title; `onPick`, for Pick one for us; `onToggleLike`; and `onBack` and `onBrowse`.
 * @returns The screen, without the sidebar or the tab bar around it. It never says when, or how much, the other person
 *   likes things (P1, P2).
 * @example
 * <SharedList you="Alex" name="Sam" matches={[{ item: dune, facts: '2024 · Movie' }]} watched={[]} … />
 */
const SharedList = ({
  matches,
  name,
  watched,
  you,
  onBack,
  onBrowse,
  onPick,
  onToggleLike,
}: Props) => {
  const [isWatchedOpen, setIsWatchedOpen] = React.useState(false);
  const watchedId = React.useId();
  const heading = React.useRef<HTMLHeadingElement>(null);
  const isFocusLost = useLostFocus();
  const isEmpty = matches.length === 0;
  const newOnes = matches.filter(({ isNew }) => isNew).length;

  // Unliking the last match removes its heart. While there are more, PosterGrid gives the focus to the next.
  React.useEffect(() => {
    if (isFocusLost()) heading.current?.focus();
  }, [isEmpty, isFocusLost]);

  /**
   * Draws titles with their facts.
   *
   * @param shown - The titles.
   * @returns The grid.
   * @example
   * gridOf(watched);
   */
  const gridOf = (shown: (Match | Watched)[]) => (
    <PosterGrid items={shown.map(({ item }) => item)}>
      {(item) => {
        const match = shown.find((other) => other.item.id === item.id);
        return (
          <PosterWithHeart
            key={item.id}
            item={item}
            facts={match?.facts}
            isNew={match?.isNew}
            liked={!match || !('liked' in match) || match.liked}
            onToggle={() => onToggleLike(item)}
          />
        );
      }}
    </PosterGrid>
  );

  return (
    <div className="@container">
      <div className="px-4 pt-4 pb-8 @2xl:px-page @2xl:pt-8">
        <SharedListHeader
          ref={heading}
          you={you}
          name={name}
          count={`${matches.length} ${matches.length === 1 ? 'match' : 'matches'}${newOnes > 0 ? ` · ${newOnes} new` : ''}`}
          onBack={onBack}
          action={
            !isEmpty && (
              <Button size="compact" onClick={onPick}>
                Pick one for us
              </Button>
            )
          }
          filters={
            !isEmpty &&
            FILTERS.map((label) => (
              <FilterButton key={label}>{label}</FilterButton>
            ))
          }
        />
        {isEmpty ? (
          <EmptyState
            picture={
              // Two hearts on their way to each other. M7 makes them move.
              <div className="flex items-center justify-center text-liked">
                <Heart className="size-16 -rotate-12" />
                <Heart className="-ml-4 size-16 rotate-12 fill-current" />
              </div>
            }
            action={<Button onClick={onBrowse}>Browse titles</Button>}
          >
            {watched.length > 0
              ? `You've watched all your matches. Keep liking titles: when you both like the same one, it shows up here.`
              : 'No matches yet. Keep liking titles: when you both like the same one, it shows up here.'}
          </EmptyState>
        ) : (
          gridOf(matches)
        )}
        {watched.length > 0 && (
          <section className="mt-8 border-t border-border pt-6">
            <h2 className="mb-4">
              <button
                type="button"
                aria-expanded={isWatchedOpen}
                aria-controls={watchedId}
                onClick={() => setIsWatchedOpen(!isWatchedOpen)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm py-2 text-lg font-semibold text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
              >
                Watched together ({watched.length})
                <ChevronDown
                  aria-hidden="true"
                  className={cn('size-5', isWatchedOpen && 'rotate-180')}
                />
              </button>
            </h2>
            <div id={watchedId} hidden={!isWatchedOpen}>
              {gridOf(watched)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default SharedList;
