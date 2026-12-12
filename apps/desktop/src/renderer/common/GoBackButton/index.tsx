/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { useNavigate } from 'react-router-dom';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Icon from '../Icon';

/**
 * The back arrow over the top-left of a screen; it returns to the previous one. The first component
 * styled with token classes only (#126).
 *
 * @returns A button named "Go back" for screen readers, with a visible focus ring.
 * @example
 * <GoBackButton /> // in MovieView, over the backdrop
 */
const GoBackButton = () => {
  const navigate = useNavigate();

  /**
   * Goes one step back in the router's history.
   *
   * @example
   * handleClick(); // from /movie/1 back to /
   */
  const handleClick = () => {
    navigate(-1);
  };

  return (
    // Preflight is off until #129, so the browser's button padding, border and background are reset
    // here. The icon is sized by font size, and text-2xl is the closest step to the old 40 px.
    <button
      type="button"
      aria-label="Go back"
      onClick={handleClick}
      className="absolute top-8 left-6 z-1 flex cursor-pointer rounded-full border-0 bg-transparent p-0 text-2xl outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <Icon name="arrow-back-circle-outline" />
    </button>
  );
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default GoBackButton;
