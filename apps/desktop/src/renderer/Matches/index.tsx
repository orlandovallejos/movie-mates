/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { BellOff, ChevronRight, Users } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Avatar from '../common/Avatar';
import IconButton from '../common/IconButton';

/*
 * The design of Matches (#133). No route opens it yet: M7 gives it the lists. Without connections, M7 shows here what
 * Connections shows, and with only one, it opens that list directly (MATCH-2).
 */

// How many posters a row shows, where there's room.
const POSTERS = 4;

export type SharedListSummary = {
  id: string;
  isMuted?: boolean;
  matches: number;
  name: string;
  newOnes: number;
  posters: string[];
};

type Props = {
  lists: SharedListSummary[];
  you: string;
  onConnections?: () => void;
};

/**
 * Every list you share, one row per person: both of you, how many matches, and how many are new.
 *
 * @param props - The `lists`, each with the other person's `name`, the number of `matches` and of new ones
 *   (`newOnes`), the addresses of its first `posters`, and whether you muted it (`isMuted`); your own name (`you`), for
 *   your photo; and on the phone, `onConnections`: it has no sidebar, so a button here opens Connections.
 * @returns The screen, without the sidebar or the tab bar around it.
 * @example
 * <Matches you="Alex" lists={[{ id: 'sam', name: 'Sam', matches: 12, newOnes: 3, posters: [] }]} />
 */
const Matches = ({ lists, you, onConnections }: Props) => (
  <div className="@container">
    <div className="max-w-4xl px-4 pt-4 pb-8 @2xl:px-page @2xl:pt-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Matches</h1>
        {onConnections && (
          <IconButton
            icon={Users}
            label="Connections"
            onClick={onConnections}
            className="bg-transparent shadow-none"
          />
        )}
      </div>
      <ul className="flex flex-col gap-3">
        {lists.map(({ id, isMuted, matches, name, newOnes, posters }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 outline-offset-2 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="flex shrink-0">
                <Avatar name={you} />
                <Avatar name={name} className="-ml-3 ring-2 ring-card" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
                  <span className="min-w-0 wrap-break-word">
                    You and {name}
                  </span>
                  {isMuted && (
                    <>
                      <BellOff
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                      <span className="sr-only">Muted</span>
                    </>
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  {matches === 0 && 'No matches yet'}
                  {matches > 0 &&
                    `${matches} ${matches === 1 ? 'match' : 'matches'}`}
                  {newOnes > 0 && (
                    <span className="rounded-sm bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
                      {newOnes} new
                    </span>
                  )}
                </span>
              </span>
              <span className="hidden gap-2 @2xl:flex">
                {posters.slice(0, POSTERS).map((poster) => (
                  <img
                    key={poster}
                    src={poster}
                    alt=""
                    className="aspect-2/3 w-12 rounded-sm object-cover"
                  />
                ))}
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

Matches.defaultProps = { onConnections: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Matches;
