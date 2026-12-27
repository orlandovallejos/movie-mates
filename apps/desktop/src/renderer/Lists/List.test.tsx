/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import sampleTitles from '../designs/sampleTitles';
import List from './List';

/**
 * Builds the screen for a list called "Marvel", where only the first title is liked.
 *
 * @param count - How many titles it has.
 * @param props - Props to change.
 * @returns The screen, to render.
 * @example
 * render(listOf(3));
 */
const listOf = (
  count: number,
  props: Partial<React.ComponentProps<typeof List>> = {}
) => (
  <List
    name="Marvel"
    items={sampleTitles(count)}
    likedIds={['1']}
    menu={<button type="button">More</button>}
    onBack={jest.fn()}
    onBrowse={jest.fn()}
    onToggleLike={jest.fn()}
    // eslint-disable-next-line react/jsx-props-no-spreading -- what each test changes
    {...props}
  />
);

describe('<List />', () => {
  it.each([
    [0, 'No titles yet'],
    [1, '1 title'],
    [12, '12 titles'],
  ])(
    'should say who can see it and its count, with %d titles',
    (count, text) => {
      render(listOf(count));
      expect(screen.getByText('Only you can see this list')).toBeVisible();
      expect(screen.getByText(text)).toBeVisible();
    }
  );

  it("should show each title's own Like, and change only that", () => {
    const onToggleLike = jest.fn();
    render(listOf(2, { onToggleLike }));
    const [first, second] = screen.getAllByRole('button', { name: /^Like / });
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(second).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(second);
    expect(onToggleLike).toHaveBeenCalledWith(
      expect.objectContaining({ id: '2' })
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('should give the focus to the name when the last title leaves', () => {
    const { rerender } = render(listOf(1));
    screen.getByRole('link').focus();
    rerender(listOf(0));
    expect(screen.getByRole('heading', { name: 'Marvel' })).toHaveFocus();
  });

  it('should send you to browse from an empty list', () => {
    const onBrowse = jest.fn();
    render(listOf(0, { onBrowse }));
    fireEvent.click(screen.getByRole('button', { name: 'Browse titles' }));
    expect(onBrowse).toHaveBeenCalledTimes(1);
  });
});
