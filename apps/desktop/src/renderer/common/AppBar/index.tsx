/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import _debounce from 'lodash/debounce';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
// Helpers
import electronHelper from '../../../helpers/electron';
import { cn } from '../../lib/utils';
// The symbol each window button shows on hover (✕, −, ⤢), drawn over its colored circle.
import closeImage from '../../../../assets/icons/window/close.png';
import minImage from '../../../../assets/icons/window/min.png';
import maxImage from '../../../../assets/icons/window/max.png';

// The window's own buttons, in macOS's order. Their colors are the `window-*` roles.
const WINDOW_BUTTONS = [
  {
    label: 'Close',
    onClick: electronHelper.closeApp,
    color: 'bg-window-close',
    image: closeImage,
  },
  {
    label: 'Minimize',
    onClick: electronHelper.minimizeApp,
    color: 'bg-window-minimize',
    image: minImage,
  },
  {
    label: 'Toggle full screen',
    onClick: electronHelper.fullScreenApp,
    color: 'bg-window-maximize',
    image: maxImage,
  },
];

/**
 * The title bar: it drags the window, holds the close, minimize and full-screen buttons, and blurs
 * what scrolls under it once the page has moved more than 100 px.
 *
 * @returns A fixed bar over the top of the window.
 * @example
 * <AppBar /> // in Layout, above every screen
 */
const AppBar = () => {
  // State:
  const [showBackground, setShowBackground] = React.useState(false);

  // Functions:
  /**
   * Shows the blurred background once the page has scrolled past 100 px, at most every 100 ms.
   *
   * @example
   * scrollHandler(); // after scrolling to 300 px, showBackground becomes true
   */
  const scrollHandler = _debounce(() => {
    if (document.documentElement.scrollTop > 100) {
      setShowBackground(true);
    } else {
      setShowBackground(false);
    }
  }, 100);

  /**
   * Stops listening for scrolling.
   *
   * @example
   * cleanUp(); // the effect's cleanup, on unmount
   */
  const cleanUp = () => {
    window.removeEventListener('scroll', scrollHandler);
  };

  // Effects:
  React.useEffect(() => {
    window.addEventListener('scroll', scrollHandler);

    return cleanUp;
  });

  return (
    // `h-4 py-2` keeps the old 32 px: without Preflight, the padding adds to the height (#129).
    <div
      onDoubleClick={electronHelper.maximizeApp}
      className={cn(
        'fixed inset-x-0 top-0 z-1 h-4 py-2 app-region-drag',
        showBackground && 'backdrop-blur-xs backdrop-contrast-80'
      )}
    >
      {/* Hovering the group, or reaching a button with the keyboard, shows every button's symbol. */}
      <div className="group inline p-3">
        {WINDOW_BUTTONS.map(({ label, onClick, color, image }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={onClick}
            className="m-0 mr-2 inline-flex cursor-default rounded-full border-0 bg-transparent p-0 outline-offset-2 last:mr-0 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className={cn('inline-flex size-3 rounded-full', color)}>
              <img
                src={image}
                alt=""
                className="hidden size-3 group-hover:block group-has-focus-visible:block"
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default AppBar;
