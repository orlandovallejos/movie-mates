/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Plus } from 'lucide-react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Components
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import ListCard from '../common/ListCard';
import PrivateHeader from '../common/PrivateHeader';

/*
 * The design of Your lists (#133). No route opens it yet: M6 gives it the saved lists.
 */

export type OwnList = { id: string; name: string; titles: MovieItem[] };

// The most lists one person can have.
const MOST_LISTS = 100;

type Props = {
  back?: string;
  lists: OwnList[];
  onBack?: () => void;
  onNewList: () => void;
};

/**
 * Your own lists, the one you added to last first: a card for each, that only you can see them, and New list.
 *
 * @param props - The `lists`, in order; `onNewList`, which opens the dialog that asks for a name; and on the phone,
 *   where this screen opens from another one, `back`, that one's name, and `onBack`.
 * @returns The screen, without the sidebar or the tab bar around it.
 * @example
 * <Lists lists={lists} onNewList={askForName} />
 */
const Lists = ({ back, lists, onBack, onNewList }: Props) => {
  const isFull = lists.length >= MOST_LISTS;
  const newList = (
    <Button
      size="compact"
      disabled={isFull}
      onClick={onNewList}
      // On a phone it sits next to Back, so it's as low as that line.
      className="@max-2xl:px-4 @max-2xl:py-2 @max-2xl:text-sm"
    >
      <Plus aria-hidden="true" />
      New list
    </Button>
  );

  return (
    <div className="@container">
      <div className="px-4 pt-4 pb-8 @2xl:px-page @2xl:pt-8">
        <PrivateHeader
          title="Your lists"
          badge="Only you can see your lists"
          back={back}
          onBack={onBack}
          action={lists.length > 0 && newList}
        />
        {isFull && (
          <p className="mb-6 text-sm text-muted-foreground">
            You&apos;ve reached 100 lists.
          </p>
        )}
        {lists.length === 0 ? (
          <EmptyState
            picture={
              <div className="grid w-48 grid-cols-4 gap-1 rounded-lg border border-dashed border-input p-3">
                {[0, 1, 2, 3].map((place) => (
                  <span
                    key={place}
                    className="aspect-2/3 rounded-sm bg-secondary"
                  />
                ))}
              </div>
            }
            action={newList}
          >
            Make lists for any mood, like &quot;Sunday films&quot; or
            &quot;Horror to watch alone&quot;. Only you see them.
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @2xl:gap-gutter @4xl:grid-cols-4">
            {lists.map(({ id, name, titles }) => (
              <ListCard
                key={id}
                name={name}
                count={titles.length}
                titles={titles}
                href={`#${id}`}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

Lists.defaultProps = { back: undefined, onBack: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Lists;
