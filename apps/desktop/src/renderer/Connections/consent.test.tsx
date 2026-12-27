/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import AnswerInvite from './AnswerInvite';
import EndConnectionDialog from './EndConnectionDialog';
import InviteDialog from './InviteDialog';

describe('<AnswerInvite />', () => {
  it('should choose no answer for you', () => {
    const onAccept = jest.fn();
    const onDecline = jest.fn();
    render(
      <AnswerInvite
        name="Sam"
        until="Nov 17"
        onAccept={onAccept}
        onDecline={onDecline}
      />
    );
    expect(document.body).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(onDecline).toHaveBeenCalledTimes(1);
    expect(onAccept).not.toHaveBeenCalled();
  });
});

describe('<EndConnectionDialog />', () => {
  it('should say what goes for both, and start on Cancel', async () => {
    const onClose = jest.fn();
    const onEnd = jest.fn();
    render(
      <EndConnectionDialog
        name="Sam"
        matches={12}
        watched={3}
        onClose={onClose}
        onEnd={onEnd}
      />
    );
    expect(
      screen.getByRole('dialog', { name: 'End your connection with Sam?' })
    ).toHaveAccessibleDescription(
      'Your shared list (12 matches, 3 watched) is deleted for both of you. Your Likes and your lists stay.'
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent
      .setup({ advanceTimers: jest.advanceTimersByTime })
      .keyboard('{Enter}');
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'End connection' }));
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

describe('<InviteDialog />', () => {
  it('should say until when the link works and what it shows', () => {
    const onCopy = jest.fn();
    render(
      <InviteDialog
        link="movie-mates.app/invite/x"
        until="Nov 21"
        waiting={3}
        onClose={jest.fn()}
        onCopy={onCopy}
      />
    );
    expect(
      screen.getByText(
        'Works once, until Nov 21. Only your name and photo show.'
      )
    ).toBeVisible();
    expect(screen.getByText('3 of 5 invites waiting')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });
});
