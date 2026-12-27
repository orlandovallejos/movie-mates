/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import sampleTitles from '../designs/sampleTitles';
import Lists, { OwnList } from './index';

/**
 * Makes lists named "List 1", "List 2" and so on, with as many titles as their number.
 *
 * @param count - How many.
 * @returns The lists.
 * @example
 * lists(2)[1].titles.length; // 2
 */
const lists = (count: number): OwnList[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${i + 1}`,
    name: `List ${i + 1}`,
    titles: sampleTitles(i + 1),
  }));

describe('<Lists />', () => {
  it.each([0, 1, 100])('should say who can see it, with %d lists', (count) => {
    render(<Lists lists={lists(count)} onNewList={jest.fn()} />);
    expect(screen.getByText('Only you can see your lists')).toBeVisible();
  });

  it('should show each list with its count', () => {
    render(<Lists lists={lists(2)} onNewList={jest.fn()} />);
    expect(screen.getByRole('link', { name: 'List 1 1 title' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'List 2 2 titles' })).toBeVisible();
  });

  it.each([0, 2])('should ask for a new list, with %d lists', (count) => {
    const onNewList = jest.fn();
    render(<Lists lists={lists(count)} onNewList={onNewList} />);
    fireEvent.click(screen.getByRole('button', { name: 'New list' }));
    expect(onNewList).toHaveBeenCalledTimes(1);
  });

  it('should stop at 100 lists, and say so', () => {
    render(<Lists lists={lists(100)} onNewList={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'New list' })).toBeDisabled();
    expect(screen.getByText("You've reached 100 lists.")).toBeVisible();
  });
});
