/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { ChevronLeft } from 'lucide-react';

type Props = { children: string; onClick?: () => void };

/**
 * The way back, over a screen's title.
 *
 * @param props - The name of the screen it goes to, as `children`, and `onClick`.
 * @returns A button with an arrow.
 * @example
 * <BackButton onClick={goBack}>Matches</BackButton>
 */
const BackButton = ({ children, onClick }: Props) => (
  <button
    type="button"
    onClick={onClick}
    className="-ml-1 inline-flex cursor-pointer items-center gap-1 rounded-sm py-2 pr-2 text-base text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
  >
    <ChevronLeft aria-hidden="true" className="size-5" />
    {children}
  </button>
);

BackButton.defaultProps = { onClick: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default BackButton;
