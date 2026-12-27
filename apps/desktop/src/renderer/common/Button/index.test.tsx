/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from './index';

/**
 * A user-event instance that advances Jest's fake timers, which this project turns on for every test.
 *
 * @returns The instance, to click and type with.
 * @example
 * await setupUser().click(screen.getByRole('button'));
 */
const setupUser = () =>
  userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

describe('<Button />', () => {
  it.each([
    'primary',
    'secondary',
    'quiet',
    'destructive',
    'outlined',
  ] as const)('should render a %s button with its label', (variant) => {
    render(<Button variant={variant}>Click me!</Button>);

    expect(screen.getByRole('button', { name: 'Click me!' })).toBeVisible();
  });

  it('should call onClick when it is clicked', async () => {
    const onClick = jest.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Click me!
      </Button>
    );

    await setupUser().click(screen.getByRole('button', { name: 'Click me!' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should not call onClick when it is disabled', async () => {
    const onClick = jest.fn();
    render(
      <Button variant="secondary" onClick={onClick} disabled>
        Click me!
      </Button>
    );

    await setupUser().click(screen.getByRole('button', { name: 'Click me!' }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('should not submit a form unless asked to', () => {
    render(<Button>Click me!</Button>);

    expect(screen.getByRole('button', { name: 'Click me!' })).toHaveAttribute(
      'type',
      'button'
    );
  });

  it("should let the caller's classes win over its own", () => {
    render(
      <Button variant="primary" className="px-4">
        Click me!
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Click me!' });
    expect(button).toHaveClass('px-4', 'bg-primary');
    expect(button).not.toHaveClass('px-12');
  });

  it('should be narrower when it is compact', () => {
    render(<Button size="compact">Click me!</Button>);

    const button = screen.getByRole('button', { name: 'Click me!' });
    expect(button).toHaveClass('px-6', 'bg-primary');
    expect(button).not.toHaveClass('px-12');
  });

  it('should pass its ref to the button element', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Click me!</Button>);

    expect(ref.current).toBe(screen.getByRole('button', { name: 'Click me!' }));
  });

  it('should give its look and its ref to its child with asChild', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <Button asChild ref={ref} className="px-4">
        <a href="#likes">See your Likes</a>
      </Button>
    );

    const link = screen.getByRole('link', { name: 'See your Likes' });
    expect(link).toHaveClass('bg-primary', 'px-4');
    expect(link).not.toHaveAttribute('type');
    expect(ref.current).toBe(link);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
