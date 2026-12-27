/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import PrivateHeader from './index';

describe('<PrivateHeader />', () => {
  it('should say what the screen is and who can see it', () => {
    render(<PrivateHeader title="Marvel" badge="Only you can see this list" />);
    expect(screen.getByRole('heading', { name: 'Marvel' })).toBeVisible();
    expect(screen.getByText('Only you can see this list')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should go back', () => {
    const onBack = jest.fn();
    render(
      <PrivateHeader
        title="Marvel"
        badge=""
        back="Your lists"
        onBack={onBack}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Your lists' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
