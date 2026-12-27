/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { ChevronDown } from 'lucide-react';

type Props = { children: string };

/**
 * A filter above a grid, as it looks closed: what it filters by, and an arrow. FilterDropdown (M5) makes it open.
 *
 * @param props - Its label, as `children`.
 * @returns A button that does nothing yet.
 * @example
 * <FilterButton>Sort: Date liked</FilterButton>
 */
const FilterButton = ({ children }: Props) => (
  <button
    type="button"
    className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-input px-3 py-2 text-sm text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
  >
    {children}
    <ChevronDown aria-hidden="true" className="size-4" />
  </button>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default FilterButton;
