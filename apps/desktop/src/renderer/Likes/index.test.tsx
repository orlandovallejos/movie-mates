/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Likes from './index';

/**
 * Makes liked titles named "Title 1", "Title 2" and so on.
 *
 * @param count - How many.
 * @returns The titles.
 * @example
 * likes(2)[1].title; // 'Title 2'
 */
const likes = (count: number): MovieItem[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${i + 1}`,
    title: `Title ${i + 1}`,
    posterPath: '/poster.jpg',
    backdropPath: '',
    voteAverage: 7,
    releaseDate: '2024-05-15',
  }));

/**
 * Draws the screen with that many Likes.
 *
 * @param count - How many.
 * @returns The two callbacks, as mocks.
 * @example
 * const { onUnlike } = renderLikes(3);
 */
const renderLikes = (count: number) => {
  const callbacks = { onUnlike: jest.fn(), onBrowse: jest.fn() };
  render(
    <Likes
      items={likes(count)}
      onUnlike={callbacks.onUnlike}
      onBrowse={callbacks.onBrowse}
    />
  );
  return callbacks;
};

describe('<Likes />', () => {
  it.each([0, 1, 48])('should say who can see it, with %d Likes', (count) => {
    renderLikes(count);
    expect(screen.getByText('Only you can see your Likes')).toBeVisible();
  });

  it('should show 20 titles, then 30 more, until there are none left', () => {
    renderLikes(60);
    expect(screen.getAllByRole('listitem')).toHaveLength(20);

    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(50);

    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(60);
    expect(
      screen.queryByRole('button', { name: 'Show more' })
    ).not.toBeInTheDocument();
  });

  it('should unlike the title whose heart is clicked', () => {
    const { onUnlike } = renderLikes(3);
    fireEvent.click(screen.getByRole('button', { name: 'Like Title 2' }));
    expect(onUnlike).toHaveBeenCalledWith(
      expect.objectContaining({ id: '2', title: 'Title 2' })
    );
  });

  it('should keep the keyboard in its place after an unlike', () => {
    const all = likes(3);
    const { rerender } = render(
      <Likes items={all} onUnlike={jest.fn()} onBrowse={jest.fn()} />
    );
    screen.getByRole('button', { name: 'Like Title 2' }).focus();
    fireEvent.click(screen.getByRole('button', { name: 'Like Title 2' }));
    rerender(
      <Likes
        items={[all[0], all[2]]}
        onUnlike={jest.fn()}
        onBrowse={jest.fn()}
      />
    );
    expect(screen.getByRole('button', { name: 'Like Title 3' })).toHaveFocus();
  });

  it('should move the focus to the heading after the last unlike', () => {
    const { rerender } = render(
      <Likes items={likes(1)} onUnlike={jest.fn()} onBrowse={jest.fn()} />
    );
    screen.getByRole('button', { name: 'Like Title 1' }).focus();
    fireEvent.click(screen.getByRole('button', { name: 'Like Title 1' }));
    rerender(<Likes items={[]} onUnlike={jest.fn()} onBrowse={jest.fn()} />);
    expect(screen.getByRole('heading', { name: 'Likes' })).toHaveFocus();
  });

  it('should not take the focus when the first Likes arrive', () => {
    const { rerender } = render(
      <Likes items={[]} onUnlike={jest.fn()} onBrowse={jest.fn()} />
    );
    rerender(
      <Likes items={likes(2)} onUnlike={jest.fn()} onBrowse={jest.fn()} />
    );
    expect(document.body).toHaveFocus();
  });

  it('should move the focus to the first new poster after Show more', () => {
    renderLikes(30);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getByRole('link', { name: /^Title 21/ })).toHaveFocus();
  });

  it('should show a tile with the title when there is no poster', () => {
    const { container } = render(
      <Likes
        items={[{ ...likes(1)[0], posterPath: '' }]}
        onUnlike={jest.fn()}
        onBrowse={jest.fn()}
      />
    );
    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.getAllByText('Title 1')).toHaveLength(2);
  });

  it('should count one Like in the singular', () => {
    renderLikes(1);
    expect(screen.getByText('1 Like')).toBeVisible();
  });

  it('should say what to do when there are no Likes', () => {
    const { onBrowse } = renderLikes(0);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Browse titles' }));
    expect(onBrowse).toHaveBeenCalledTimes(1);
  });

  it('should show the way to your lists, only on the phone', () => {
    const { rerender } = render(
      <Likes items={[]} onUnlike={jest.fn()} onBrowse={jest.fn()} />
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    rerender(
      <Likes
        items={[]}
        listCount={5}
        onUnlike={jest.fn()}
        onBrowse={jest.fn()}
      />
    );
    expect(
      screen.getByRole('link', { name: 'Your lists 5 lists' })
    ).toBeVisible();
  });
});
