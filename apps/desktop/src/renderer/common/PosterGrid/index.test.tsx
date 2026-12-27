/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import sampleTitles from '../../designs/sampleTitles';
import PosterGrid from './index';

const TITLES = sampleTitles(3);

/**
 * Draws the grid with a link and a Remove button for each title.
 *
 * @param items - The titles.
 * @returns The grid.
 * @example
 * render(gridOf(TITLES));
 */
const gridOf = (items: typeof TITLES) => (
  <PosterGrid items={items}>
    {({ id, title }) => (
      <li key={id}>
        <a href={`#${id}`}>{title}</a>
        <button type="button">Remove {title}</button>
      </li>
    )}
  </PosterGrid>
);

describe('<PosterGrid />', () => {
  it('should give the focus to the title that takes the place of a removed one', () => {
    const { rerender } = render(gridOf(TITLES));
    screen.getByRole('button', { name: `Remove ${TITLES[1].title}` }).focus();
    rerender(gridOf([TITLES[0], TITLES[2]]));
    expect(screen.getByRole('link', { name: TITLES[2].title })).toHaveFocus();
  });

  it('should give the focus to the last title when the removed one was the last', () => {
    const { rerender } = render(gridOf(TITLES));
    screen.getByRole('button', { name: `Remove ${TITLES[2].title}` }).focus();
    rerender(gridOf([TITLES[0], TITLES[1]]));
    expect(screen.getByRole('link', { name: TITLES[1].title })).toHaveFocus();
  });

  it('should leave the focus alone when it has moved out of the grid', () => {
    const { rerender } = render(
      <>
        <button type="button">Undo</button>
        {gridOf(TITLES)}
      </>
    );
    screen.getByRole('link', { name: TITLES[1].title }).focus();
    const undo = screen.getByRole('button', { name: 'Undo' });
    undo.focus();
    rerender(
      <>
        <button type="button">Undo</button>
        {gridOf([TITLES[0], TITLES[2]])}
      </>
    );
    expect(undo).toHaveFocus();
  });

  it('should leave the focus alone when another title is removed', () => {
    const { rerender } = render(gridOf(TITLES));
    const kept = screen.getByRole('link', { name: TITLES[0].title });
    kept.focus();
    rerender(gridOf([TITLES[0], TITLES[2]]));
    expect(kept).toHaveFocus();
  });
});
