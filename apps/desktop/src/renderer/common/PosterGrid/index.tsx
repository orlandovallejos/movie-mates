/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { MovieItem } from '@movie-mates/core';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import useLostFocus from '../../lib/useLostFocus';
import Button from '../Button';

// Decision 18: 20 titles, then 30 more with each Show more.
const FIRST_PAGE = 20;
const NEXT_PAGE = 30;

const HEART = '[aria-pressed]';

type Props = {
  items: MovieItem[];
  children: (item: MovieItem) => React.ReactNode;
};

/**
 * The grid of posters that Likes, a list and a shared match list have in common: 20 titles, then 30 more with each
 * Show more. It scrolls down, never sideways.
 *
 * It keeps the keyboard in its place. A click can remove the very control that was clicked (an unlike, Remove from
 * this list), and the focus with it: then the title that took its place gets it, or the last one. After Show more,
 * the first of the new titles does.
 *
 * @param props - The titles (`items`), and `children`, a function that draws one of them as a `<li>` with a `key`.
 * @returns The list, and Show more while there are titles left.
 * @example
 * <PosterGrid items={likes}>
 *   {(item) => <PosterWithHeart key={item.id} item={item} liked onToggle={() => remove(item)} />}
 * </PosterGrid>
 */
const PosterGrid = ({ items, children }: Props) => {
  const [shown, setShown] = React.useState(FIRST_PAGE);
  const grid = React.useRef<HTMLUListElement>(null);
  const isFocusLost = useLostFocus();
  // The control that was used last, and where it was.
  const last = React.useRef<{ control: Element; index: number }>();
  const showMoreFrom = React.useRef<number>();

  /**
   * Remembers the link or button that was used, before what it does can remove it.
   *
   * @param event - A click or a focus anywhere in the grid.
   * @example
   * <ul onClickCapture={remember} />
   */
  const remember = ({ target }: React.SyntheticEvent) => {
    const control = (target as Element).closest('a, button');
    const title = control?.closest('li');
    // A menu opened from a poster is drawn elsewhere in the page: the poster's own button counts, not the menu's.
    const index = Array.from(grid.current?.children ?? []).findIndex(
      (child) => child === title
    );
    if (!control || index === -1) return;
    last.current = { control, index };
  };

  /**
   * Gives the focus to one title's link or heart.
   *
   * @param index - The title's place. Past the end, it's the last one.
   * @param on - Which of its controls, as a selector.
   * @example
   * focusOn(3, 'a'); // the fourth poster
   */
  const focusOn = (index: number, on: string) => {
    const targets = grid.current?.querySelectorAll<HTMLElement>(on) ?? [];
    targets[Math.min(index, targets.length - 1)]?.focus();
  };

  React.useEffect(() => {
    if (!last.current || !isFocusLost()) return;
    const { control, index } = last.current;
    last.current = undefined;
    focusOn(index, control.matches(HEART) ? HEART : 'a');
  }, [items, isFocusLost]);

  React.useEffect(() => {
    if (showMoreFrom.current === undefined) return;
    focusOn(showMoreFrom.current, 'a');
    showMoreFrom.current = undefined;
  }, [shown]);

  return (
    <>
      <ul
        ref={grid}
        onClickCapture={remember}
        onFocusCapture={remember}
        className="grid grid-cols-3 gap-x-3 gap-y-6 @2xl:grid-cols-4 @2xl:gap-x-gutter @4xl:grid-cols-6"
      >
        {items.slice(0, shown).map(children)}
      </ul>
      {items.length > shown && (
        <div className="mt-8 flex justify-center">
          <Button
            variant="quiet"
            onClick={() => {
              showMoreFrom.current = shown;
              setShown(shown + NEXT_PAGE);
            }}
          >
            Show more
          </Button>
        </div>
      )}
    </>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export { default as PosterWithHeart } from './PosterWithHeart';
export default PosterGrid;
