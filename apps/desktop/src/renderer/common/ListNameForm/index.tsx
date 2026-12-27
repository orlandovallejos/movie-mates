/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { LONGEST_LIST_NAME } from '../../lib/listLimits';
import Button from '../Button';
import TextField from '../TextField';

type Props = {
  cancel?: React.ReactNode;
  name?: string;
  submit: string;
  taken: string[];
  onSave: (name: string) => void;
};

/**
 * The field for a list's name, with its rules (LIST-1): it can't be empty, and two of your lists can't have the same
 * name, whatever the capitals.
 *
 * @param props - The current `name` when it's a rename; `submit`, what the button says; the names of your other lists
 *   (`taken`); `onSave`, called with the name without the spaces around it; and `cancel`, a button to put before the
 *   other one, if any.
 * @param ref - Set to the `<input>`.
 * @returns The form.
 * @example
 * <ListNameForm submit="Create" taken={['Watch later']} onSave={create} />
 */
const ListNameForm = React.forwardRef<HTMLInputElement, Props>(
  ({ cancel, name, submit, taken, onSave }, ref) => {
    const [value, setValue] = React.useState(name ?? '');
    const trimmed = value.trim();
    const isTaken = taken.some(
      (other) => other.toLowerCase() === trimmed.toLowerCase()
    );

    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (trimmed && !isTaken) onSave(trimmed);
        }}
      >
        <TextField
          ref={ref}
          label="Name"
          value={value}
          onChange={setValue}
          maxLength={LONGEST_LIST_NAME}
          error={isTaken ? 'You already have a list with this name.' : ''}
        />
        {/* The same row as DialogFooter, which only works in a dialog. */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {cancel}
          <Button type="submit" size="compact" disabled={!trimmed || isTaken}>
            {submit}
          </Button>
        </div>
      </form>
    );
  }
);
ListNameForm.displayName = 'ListNameForm';
ListNameForm.defaultProps = { cancel: undefined, name: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ListNameForm;
