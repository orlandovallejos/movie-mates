/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from '../common/Button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from '../common/Dialog';
import TextField from '../common/TextField';

const LONGEST_NAME = 50;

type Props = {
  name?: string;
  taken: string[];
  onClose: () => void;
  onSave: (name: string) => void;
};

/**
 * Asks for a list's name: a new list's, or another one for a list you have. A dialog, and a sheet at the bottom on
 * the phone. Two of your lists can't have the same name, and capital letters don't make a difference (LIST-1).
 *
 * @param props - The current `name` when it's a rename, none for a new list; the names of your other lists
 *   (`taken`); `onSave`, called with the name without the spaces around it; and `onClose`.
 * @returns The open dialog.
 * @example
 * <ListNameDialog taken={['Watch later']} onSave={create} onClose={close} />
 */
const ListNameDialog = ({ name, taken, onClose, onSave }: Props) => {
  const [value, setValue] = React.useState(name ?? '');
  const field = React.useRef<HTMLInputElement>(null);
  const isNew = name === undefined;
  const trimmed = value.trim();
  const isTaken = taken.some(
    (other) => other.toLowerCase() === trimmed.toLowerCase()
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        sheet
        aria-describedby={undefined}
        // The name comes selected, so typing replaces it.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          field.current?.focus();
          field.current?.select();
        }}
      >
        <DialogTitle>{isNew ? 'New list' : 'Rename list'}</DialogTitle>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (trimmed && !isTaken) onSave(trimmed);
          }}
        >
          <TextField
            ref={field}
            label="Name"
            value={value}
            onChange={setValue}
            maxLength={LONGEST_NAME}
            error={isTaken ? 'You already have a list with this name.' : ''}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="quiet" className="max-sm:hidden">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="compact" disabled={!trimmed || isTaken}>
              {isNew ? 'Create' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

ListNameDialog.defaultProps = { name: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ListNameDialog;
