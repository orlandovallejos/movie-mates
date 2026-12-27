/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';

/**
 * Gives the focus to an element when a value changes, but not when the screen opens. For a change that removes the
 * control that was used, such as unliking the last title: without it, the keyboard would lose its place.
 *
 * @param value - What to watch, such as whether the grid is empty.
 * @returns A ref for the element that gets the focus. If it isn't a control, it needs `tabIndex={-1}`.
 * @example
 * const heading = useFocusOnChange<HTMLHeadingElement>(items.length === 0);
 * <h1 ref={heading} tabIndex={-1}>Likes</h1>
 */
const useFocusOnChange = <T extends HTMLElement>(value: unknown) => {
  const element = React.useRef<T>(null);
  const before = React.useRef(value);

  React.useEffect(() => {
    if (Object.is(before.current, value)) return;
    before.current = value;
    element.current?.focus();
  }, [value]);

  return element;
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default useFocusOnChange;
