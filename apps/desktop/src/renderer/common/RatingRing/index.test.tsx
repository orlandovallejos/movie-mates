/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { render, screen } from '@testing-library/react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import RatingRing, { ratingLevel } from './index';

/**
 * Finds the ring's arc, the circle whose dash shows the rating. The SVG is hidden from screen readers, so
 * it has no role to query by.
 *
 * @param container - The element `render` returned.
 * @returns The arc's `<circle>`.
 * @example
 * const arc = getArc(render(<RatingRing value={5} />).container);
 */
const getArc = (container: HTMLElement) =>
  container.querySelector('[data-slot="rating-ring-arc"]') as SVGCircleElement;

describe('ratingLevel', () => {
  it.each([
    [0, 'low'],
    [3.9, 'low'],
    [4, 'medium'],
    [6.9, 'medium'],
    [7, 'high'],
    [10, 'high'],
  ])('should sort %p as %p', (value, level) => {
    expect(ratingLevel(value)).toBe(level);
  });
});

describe('<RatingRing />', () => {
  it('should show the rating with one decimal, read as "out of 10"', () => {
    render(<RatingRing value={7.84} />);

    expect(screen.getByText('7.8')).toBeVisible();
    expect(screen.getByText(/7\.8/)).toHaveTextContent('7.8 out of 10');
  });

  it.each([
    [2.5, 'stroke-rating-low'],
    [5, 'stroke-rating-medium'],
    [8, 'stroke-rating-high'],
  ])('should draw a %p rating with %s', (value, strokeClass) => {
    const { container } = render(<RatingRing value={value} />);

    expect(getArc(container)).toHaveClass(strokeClass);
  });

  it('should fill the ring as far as the rating goes', () => {
    const { container } = render(<RatingRing value={7.5} />);

    const arc = getArc(container);
    const circumference = Number(arc.getAttribute('stroke-dasharray'));
    const offset = Number(arc.getAttribute('stroke-dashoffset'));
    // 7.5 out of 10 leaves a quarter of the ring empty.
    expect(offset / circumference).toBeCloseTo(0.25);
  });

  it('should keep a value outside 0 to 10 inside the ring', () => {
    const { container } = render(<RatingRing value={12} />);

    expect(Number(getArc(container).getAttribute('stroke-dashoffset'))).toBe(0);
    expect(screen.getByText(/^10/)).toHaveTextContent('10 out of 10');
  });
});
