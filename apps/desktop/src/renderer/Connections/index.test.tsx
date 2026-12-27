/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Connections from './index';

const SAM = {
  id: 'sam',
  href: '#sam',
  name: 'Sam',
  since: 'March',
  matches: 12,
};
const PRIYA = { id: 'priya', name: 'Priya', until: 'Nov 17' };
const SENT = { id: '1', link: '…/7Kp2xQ9m', made: 'Nov 10', until: 'Nov 17' };

/**
 * Builds the screen, with one connection unless the props say otherwise.
 *
 * @param props - Props to change.
 * @returns The screen, to render.
 * @example
 * render(connectionsWith({ received: [PRIYA] }));
 */
const connectionsWith = (
  props: Partial<React.ComponentProps<typeof Connections>> = {}
) => (
  <Connections
    connections={[SAM]}
    received={[]}
    sent={[]}
    onAccept={jest.fn()}
    onCopy={jest.fn()}
    onDecline={jest.fn()}
    onInvite={jest.fn()}
    onRevoke={jest.fn()}
    renderMenu={() => null}
    // eslint-disable-next-line react/jsx-props-no-spreading -- what each test changes
    {...props}
  />
);

describe('<Connections />', () => {
  it('should show a name, since when, and the matches of a connection', () => {
    render(
      connectionsWith({
        connections: [
          SAM,
          { ...SAM, id: 'jo', name: 'Jo', matches: 1, isMuted: true },
        ],
      })
    );
    const [sam, jo] = screen.getAllByRole('listitem');
    // All it may say about someone (P4): the letter is their photo.
    expect(sam).toHaveTextContent(/^SSamConnected since March · 12 matches$/);
    expect(jo).toHaveTextContent('Connected since March · 1 match');
    expect(within(jo).getByText('Muted')).toBeInTheDocument();
  });

  it('should answer an invite, and give the focus to the title', () => {
    const onDecline = jest.fn();
    const { rerender } = render(
      connectionsWith({ received: [PRIYA], onDecline })
    );
    expect(screen.getByRole('button', { name: 'Accept Priya' })).toBeVisible();
    const decline = screen.getByRole('button', { name: 'Decline Priya' });
    decline.focus();
    fireEvent.click(decline);
    expect(onDecline).toHaveBeenCalledWith(PRIYA);

    rerender(connectionsWith());
    expect(
      screen.queryByRole('region', { name: 'Invites for you' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('should copy and revoke an invite you sent', () => {
    const onCopy = jest.fn();
    const onRevoke = jest.fn();
    render(connectionsWith({ sent: [SENT], onCopy, onRevoke }));
    expect(screen.getByText('1 of 5')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /^Copy link/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Revoke/ }));
    expect(onCopy).toHaveBeenCalledWith(SENT);
    expect(onRevoke).toHaveBeenCalledWith(SENT);
  });

  it('should offer to invite someone when there is nobody', () => {
    const onInvite = jest.fn();
    render(connectionsWith({ connections: [], onInvite }));
    fireEvent.click(screen.getByRole('button', { name: 'Invite someone' }));
    expect(onInvite).toHaveBeenCalledTimes(1);
  });

  it('should not invite more people at 20 connections', () => {
    render(
      connectionsWith({
        connections: Array.from({ length: 20 }, (_, i) => ({
          ...SAM,
          id: `${i}`,
        })),
      })
    );
    expect(
      screen.getByRole('button', { name: 'Invite someone' })
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Invite someone' })
    ).toHaveAccessibleDescription(/^You've reached 20/);
    expect(screen.getByText(/You've reached 20 connections/)).toBeVisible();
  });
});
