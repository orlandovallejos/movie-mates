/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import EmptyState from './index';

describe('<EmptyState />', () => {
  it('should show the line and the action, and hide the picture from screen readers', () => {
    render(
      <EmptyState
        picture={<img src="/heart.svg" alt="A heart" />}
        action={<button type="button">Browse titles</button>}
      >
        Nothing here yet.
      </EmptyState>
    );
    expect(screen.getByText('Nothing here yet.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Browse titles' })).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
