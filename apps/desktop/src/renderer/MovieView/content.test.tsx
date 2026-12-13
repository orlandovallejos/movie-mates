import React from 'react';
import { render, screen } from '@testing-library/react';
import Content from './content';

const movie = {
  title: 'A movie',
  status: 'Released',
  original_language: 'en',
  budget: 1500000,
  revenue: 2500000000,
} as never;

describe('<Content />', () => {
  it('should list the additional info as names and values', () => {
    render(<Content movie={movie} />);

    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(
      ['Status', 'Original language', 'Budget', 'Revenue']
    );
    expect(
      screen.getAllByRole('definition').map((value) => value.textContent)
    ).toEqual(['Released', 'English', '1.50 M', '2.50 B']);
  });

  it('should not repeat the title, which the header already shows (#141)', () => {
    render(<Content movie={movie} />);

    expect(screen.queryByText('A movie')).not.toBeInTheDocument();
  });
});
