/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import sampleTitles from '../designs/sampleTitles';
import SharedList from './SharedList';

/**
 * Builds the list you share with Sam.
 *
 * @param count - How many matches there are. The first one is new.
 * @param props - Props to change.
 * @returns The screen, to render.
 * @example
 * render(sharedListOf(3));
 */
const sharedListOf = (
  count: number,
  props: Partial<React.ComponentProps<typeof SharedList>> = {}
) => (
  <SharedList
    you="Alex"
    name="Sam"
    matches={sampleTitles(count).map((item, index) => ({
      item,
      facts: '2024 · Movie',
      isNew: index === 0,
    }))}
    watched={[]}
    onBack={jest.fn()}
    onBrowse={jest.fn()}
    onPick={jest.fn()}
    onToggleLike={jest.fn()}
    // eslint-disable-next-line react/jsx-props-no-spreading -- what each test changes
    {...props}
  />
);

describe('<SharedList />', () => {
  it('should say who shares it, and never that it is private', () => {
    render(sharedListOf(2));
    expect(screen.getByRole('heading', { name: 'You and Sam' })).toBeVisible();
    expect(screen.getByText('Only you and Sam see this list')).toBeVisible();
    expect(screen.getByText('2 matches · 1 new')).toBeVisible();
    expect(screen.queryByText(/Only you can see/)).not.toBeInTheDocument();
  });

  it('should mark the new matches', () => {
    render(sharedListOf(2));
    const [first, second] = screen.getAllByRole('link');
    expect(first).toHaveTextContent('New');
    expect(second).not.toHaveTextContent('New');
  });

  it('should keep the watched titles closed until you open them', () => {
    const [item] = sampleTitles(1);
    const onToggleLike = jest.fn();
    render(
      sharedListOf(0, {
        watched: [{ item, facts: 'Watched Nov 14', liked: false }],
        onToggleLike,
      })
    );
    const button = screen.getByRole('button', { name: 'Watched together (1)' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Watched Nov 14')).not.toBeVisible();
    fireEvent.click(button);
    expect(screen.getByText('Watched Nov 14')).toBeVisible();
    // It stays without your Like, and you can like it again.
    const heart = screen.getByRole('button', { name: /^Like / });
    expect(heart).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(heart);
    expect(onToggleLike).toHaveBeenCalledWith(item);
    // Not "No matches yet": that isn't true for these two.
    expect(screen.getByText(/^You've watched all your matches/)).toBeVisible();
  });

  it('should offer nothing to pick or filter without matches', () => {
    const onBrowse = jest.fn();
    render(sharedListOf(0, { onBrowse }));
    expect(screen.getByText(/^No matches yet/)).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Pick one for us' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Browse titles' }));
    expect(onBrowse).toHaveBeenCalledTimes(1);
  });

  it('should give the focus to the title when the last match leaves', () => {
    const onToggleLike = jest.fn();
    const { rerender } = render(sharedListOf(1, { onToggleLike }));
    const heart = screen.getByRole('button', { name: /^Like / });
    heart.focus();
    fireEvent.click(heart);
    expect(onToggleLike).toHaveBeenCalledTimes(1);
    rerender(sharedListOf(0));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });
});
