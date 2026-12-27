/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Blend } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Matches from '../Matches';
import Message from './Message';
import sampleTitles from './sampleTitles';
import ScreenFrame, { type Size } from './ScreenFrame';

const POSTERS = sampleTitles(6).map(
  ({ posterPath }) => `/images/w780${posterPath}`
);
const LISTS = [
  { id: 'sam', name: 'Sam', matches: 12, newOnes: 3, posters: POSTERS },
  {
    id: 'jo',
    name: 'Jo',
    matches: 5,
    newOnes: 0,
    posters: POSTERS.slice(2),
  },
  {
    id: 'robin',
    name: 'Robin',
    isMuted: true,
    matches: 0,
    newOnes: 0,
    posters: [],
  },
];

type Props = { hasNewMatch?: boolean; size: Size };

/**
 * Only for stories: Matches in the app's frame, with or without the message of a new match.
 *
 * @param props - The frame's `size`, and whether a match just arrived (`hasNewMatch`).
 * @returns The whole window.
 * @example
 * <MatchesInApp size="phone" hasNewMatch />
 */
const MatchesInApp = ({ hasNewMatch, size }: Props) => (
  <ScreenFrame
    size={size}
    current="Matches"
    message={
      hasNewMatch && (
        <Message action="Open" icon={Blend} onAction={() => {}}>
          New match with Sam: The Last Sunset
        </Message>
      )
    }
  >
    <Matches
      you="Alex"
      lists={LISTS}
      onConnections={size === 'phone' ? () => {} : undefined}
    />
  </ScreenFrame>
);

MatchesInApp.defaultProps = { hasNewMatch: false };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default MatchesInApp;
