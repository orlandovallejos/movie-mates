/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import HeartToggle from './index';

describe('<HeartToggle />', () => {
  it('should be named after the title and say whether it is pressed', () => {
    const { rerender } = render(
      <HeartToggle title="Dune" liked={false} onToggle={jest.fn()} />
    );
    const heart = screen.getByRole('button', { name: 'Like Dune' });
    expect(heart).toHaveAttribute('aria-pressed', 'false');

    rerender(<HeartToggle title="Dune" liked onToggle={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Like Dune' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('should ask for the opposite of what it shows', () => {
    const onToggle = jest.fn();
    const { rerender } = render(
      <HeartToggle title="Dune" liked={false} onToggle={onToggle} />
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenLastCalledWith(true);

    rerender(<HeartToggle title="Dune" liked onToggle={onToggle} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenLastCalledWith(false);
  });

  it('should still take a click while saving', () => {
    const onToggle = jest.fn();
    render(
      <HeartToggle title="Dune" liked status="saving" onToggle={onToggle} />
    );
    const heart = screen.getByRole('button');
    expect(heart).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(heart);
    expect(onToggle).toHaveBeenCalledWith(false);
  });

  it('should mark a failed save', () => {
    const { container } = render(
      <HeartToggle
        title="Dune"
        liked={false}
        status="failed"
        onToggle={jest.fn()}
      />
    );
    expect(
      container.querySelector('[data-slot="heart-failed"]')
    ).toBeInTheDocument();
  });

  it('should ask for the reason instead of toggling while disabled', () => {
    const onToggle = jest.fn();
    const onDisabledClick = jest.fn();
    render(
      <HeartToggle
        title="Dune"
        liked={false}
        disabled
        onToggle={onToggle}
        onDisabledClick={onDisabledClick}
      />
    );
    const heart = screen.getByRole('button');
    expect(heart).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(heart);
    expect(onToggle).not.toHaveBeenCalled();
    expect(onDisabledClick).toHaveBeenCalledTimes(1);
  });
});
