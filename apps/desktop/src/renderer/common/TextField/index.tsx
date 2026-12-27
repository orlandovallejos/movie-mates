/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

type Props = {
  error?: string;
  label: string;
  maxLength: number;
  value: string;
  onChange: (value: string) => void;
};

/**
 * A field for a short text, with its label over it, how much of the limit is used, and what's wrong under it, if
 * anything. The place for the error is always there, so nothing moves when it shows.
 *
 * @param props - The `label`; the `value` and `onChange`, called with the new one; `maxLength`, where the field stops
 *   accepting characters; and the `error`, if any.
 * @param ref - Set to the `<input>`.
 * @returns The field, with the label and the error linked to it for screen readers.
 * @example
 * <TextField label="Name" value={name} onChange={setName} maxLength={50} />
 */
const TextField = React.forwardRef<HTMLInputElement, Props>(
  ({ error, label, maxLength, value, onChange }, ref) => {
    const id = React.useId();

    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-sm text-foreground">
          {label}
        </label>
        <div
          className={cn(
            'flex items-center gap-3 rounded-sm border border-input px-3 outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-ring',
            error && 'border-destructive'
          )}
        >
          <input
            ref={ref}
            id={id}
            value={value}
            maxLength={maxLength}
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-error`}
            onChange={(event) => onChange(event.target.value)}
            className="min-w-0 flex-1 bg-transparent py-3 text-base text-foreground outline-none"
          />
          <span aria-hidden="true" className="text-sm text-muted-foreground">
            {value.length}/{maxLength}
          </span>
        </div>
        <p
          id={`${id}-error`}
          role="alert"
          className="min-h-5 text-sm text-destructive"
        >
          {error}
        </p>
      </div>
    );
  }
);
TextField.displayName = 'TextField';
TextField.defaultProps = { error: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default TextField;
