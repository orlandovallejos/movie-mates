/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import MatchesInApp from '../designs/MatchesInApp';
import Matches from './index';

/**
 * Builds the screen with one list, shared with Sam.
 *
 * @param matches - How many matches it has.
 * @param newOnes - How many of them are new.
 * @returns The screen, to render.
 * @example
 * render(matchesWith(12, 3));
 */
const matchesWith = (matches: number, newOnes: number) => (
  <Matches
    you="Alex"
    lists={[{ id: 'sam', name: 'Sam', matches, newOnes, posters: [] }]}
  />
);

describe('<Matches />', () => {
  it('should say how many matches there are, and how many are new', () => {
    render(matchesWith(12, 3));
    const row = screen.getByRole('link', { name: /You and Sam/ });
    expect(row).toHaveTextContent('12 matches');
    expect(row).toHaveTextContent('3 new');
  });

  it('should not talk about new matches when there are none', () => {
    const { rerender } = render(matchesWith(1, 0));
    expect(screen.getByRole('link')).toHaveTextContent(/1 match$/);
    rerender(matchesWith(0, 0));
    expect(screen.getByRole('link')).toHaveTextContent(/No matches yet$/);
  });

  it('should say which lists are muted, and open Connections on the phone', () => {
    const onConnections = jest.fn();
    render(
      <Matches
        you="Alex"
        lists={[
          {
            id: 'sam',
            isMuted: true,
            matches: 2,
            name: 'Sam',
            newOnes: 0,
            posters: [],
          },
        ]}
        onConnections={onConnections}
      />
    );
    expect(screen.getByRole('link')).toHaveTextContent('Muted');
    fireEvent.click(screen.getByRole('button', { name: 'Connections' }));
    expect(onConnections).toHaveBeenCalledTimes(1);
  });

  it('should announce a new match without taking the focus', () => {
    render(<MatchesInApp size="desktop" hasNewMatch />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'New match with Sam: The Last Sunset'
    );
    expect(document.body).toHaveFocus();
  });
});
