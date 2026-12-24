import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Vibrant } from 'node-vibrant/browser';
import { imageHelper } from '@movie-mates/core';
import Header from './header';

jest.mock('node-vibrant/browser', () => ({
  Vibrant: jest.fn(),
}));

const baseMovie = {
  title: 'A movie',
  tagline: 'A tagline',
  overview: 'An overview',
  release_date: '2018-05-15T12:00:00',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  vote_average: 7.84,
};
const movie = baseMovie as never;

/**
 * A user-event instance that advances Jest's fake timers, which this project turns on for every test.
 *
 * @returns The instance, to click and type with.
 * @example
 * await setupUser().click(screen.getByRole('button'));
 */
const setupUser = () =>
  userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

/**
 * Reads the tint the header set, the `--poster-tint` CSS variable on its tinted layer.
 *
 * @param container - The element `render` returned.
 * @returns The variable's value, such as `#123456`.
 * @example
 * getTint(render(<Header movie={movie} />).container); // 'var(--color-poster-fallback)' at first
 */
const getTint = (container: HTMLElement) =>
  (
    container.querySelector('[style*="--poster-tint"]') as HTMLElement
  ).style.getPropertyValue('--poster-tint');

/**
 * Says how the header drew its text: the text's color class, and whether there's a dark layer under it.
 *
 * @param container - The element `render` returned.
 * @returns The class and the layer's presence.
 * @example
 * getTextStyle(container); // { color: 'text-foreground', scrim: false } on a dark tint
 */
const getTextStyle = (container: HTMLElement) => ({
  color: container
    .querySelector('[style*="--poster-tint"]')
    ?.className.match(/text-(overlay-)?(foreground|background)/)?.[0],
  scrim: container.querySelector('[data-slot="tint-scrim"]') !== null,
});

const mockPalette = (getPalette: jest.Mock) => {
  jest.mocked(Vibrant).mockImplementation((() => ({ getPalette })) as never);
};

describe('<Header />', () => {
  beforeAll(() => {
    imageHelper.setBaseURL({ url: 'https://images.test/' });
  });

  beforeEach(() => {
    mockPalette(jest.fn().mockResolvedValue({ Vibrant: { hex: '#123456' } }));
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should show the movie details', async () => {
    render(<Header movie={movie} />);

    expect(screen.getByText('A movie', { selector: 'h1' })).toBeInTheDocument();
    expect(screen.getByText('A tagline')).toBeInTheDocument();
    expect(screen.getByText('An overview')).toBeInTheDocument();
    expect(screen.getByText('5/15/2018')).toBeInTheDocument();
    expect(screen.getByText('7.8')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'A movie' })).toHaveAttribute(
      'src',
      imageHelper.getPosterImage('/poster.jpg')
    );
    await waitFor(() => expect(Vibrant).toHaveBeenCalled());
  });

  it('should not offer a trailer without a key', () => {
    render(<Header movie={movie} />);

    expect(screen.queryByText('Play trailer')).not.toBeInTheDocument();
  });

  it('should open the trailer in a dialog named after the title', async () => {
    const user = setupUser();
    render(<Header movie={movie} trailerKey="abc123" />);

    await user.click(screen.getByRole('button', { name: 'Play trailer' }));

    const dialog = screen.getByRole('dialog', { name: 'Trailer for A movie' });
    const player = screen.getByTitle('Trailer for A movie, on YouTube');
    expect(dialog).toContainElement(player);
    expect(player).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/abc123'
    );
  });

  it('should close the trailer and give focus back to Play trailer', async () => {
    const user = setupUser();
    render(<Header movie={movie} trailerKey="abc123" />);
    const playTrailer = screen.getByRole('button', { name: 'Play trailer' });

    await user.click(playTrailer);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(playTrailer).toHaveFocus();
  });

  it.each([
    [8, 'high'],
    [5, 'medium'],
    [2, 'low'],
  ])('should rate a vote average of %p as %s', (voteAverage, level) => {
    const { container } = render(
      <Header movie={{ ...baseMovie, vote_average: voteAverage } as never} />
    );

    expect(
      container.querySelector('[data-slot="rating-ring"]')
    ).toHaveAttribute('data-level', level);
  });

  it("should tint the header with the poster's vibrant color", async () => {
    const { container } = render(<Header movie={movie} />);

    await waitFor(() => expect(getTint(container)).toBe('#123456'));
  });

  it('should fall back to the theme color when the palette fails', async () => {
    const getPalette = jest.fn().mockRejectedValue(new Error('CORS'));
    mockPalette(getPalette);

    const { container } = render(<Header movie={movie} />);

    await waitFor(() => expect(getPalette).toHaveBeenCalled());
    expect(getTint(container)).toBe('var(--color-poster-fallback)');
  });

  describe('text color (A11Y-3)', () => {
    // Jest loads no stylesheet, so these stand in for the tokens' values in each theme.
    const themes = {
      dark: {
        '--color-foreground': '#f5f5f5',
        '--color-background': '#101010',
        '--color-poster-fallback': '#707070',
      },
      light: {
        '--color-foreground': '#0a0a0a',
        '--color-background': '#fff',
        '--color-poster-fallback': '#8a8a8a',
      },
    };
    const root = document.documentElement;

    afterEach(() => {
      root.removeAttribute('style');
    });

    it.each([
      ['dark', 'light', '#fcdc4c', 'text-background', false],
      ['dark', 'dark', '#1d1da8', 'text-foreground', false],
      ['dark', 'mid-gray', '#777777', 'text-overlay-foreground', true],
      ['light', 'light', '#fcdc4c', 'text-foreground', false],
      ['light', 'dark', '#1d1da8', 'text-background', false],
      ['light', 'mid-gray', '#777777', 'text-overlay-foreground', true],
    ] as const)(
      'should be readable in the %s theme on a %s poster (%s)',
      async (theme, _name, hex, color, scrim) => {
        Object.entries(themes[theme]).forEach(([token, value]) =>
          root.style.setProperty(token, value)
        );
        mockPalette(jest.fn().mockResolvedValue({ Vibrant: { hex } }));

        const { container } = render(<Header movie={movie} />);

        await waitFor(() => expect(getTint(container)).toBe(hex));
        expect(getTextStyle(container)).toEqual({ color, scrim });
      }
    );

    // The dark theme's fallback is a mid gray, too dark for one and too light for the other.
    it.each([
      ['dark', 'text-overlay-foreground', true],
      ['light', 'text-foreground', false],
    ] as const)(
      'should be readable on the %s theme fallback tint',
      async (theme, color, scrim) => {
        Object.entries(themes[theme]).forEach(([token, value]) =>
          root.style.setProperty(token, value)
        );
        const getPalette = jest.fn().mockRejectedValue(new Error('CORS'));
        mockPalette(getPalette);

        const { container } = render(<Header movie={movie} />);

        await waitFor(() => expect(getPalette).toHaveBeenCalled());
        expect(getTextStyle(container)).toEqual({ color, scrim });
      }
    );

    it('should add the dark layer when the tokens cannot be read', async () => {
      const { container } = render(<Header movie={movie} />);

      await waitFor(() => expect(getTint(container)).toBe('#123456'));
      expect(getTextStyle(container).scrim).toBe(true);
    });
  });
});
