/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';

/**
 * Tells whether what a screen just drew took the focus away, because the control that had it is gone. Only then
 * should code move the focus: a person who is using something else keeps their place.
 *
 * @returns A function to call in an effect. It returns true when the focused control was removed.
 * @example
 * const isFocusLost = useLostFocus();
 * React.useEffect(() => {
 *   if (isFocusLost()) heading.current?.focus(); // after unliking the last title with its heart
 * });
 */
const useLostFocus = () => {
  // What has the focus while React works out what to draw, so before it removes anything.
  const focused = React.useRef<Element | null>(null);
  focused.current = document.activeElement;

  return React.useCallback(
    () => focused.current !== null && !focused.current.isConnected,
    []
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default useLostFocus;
