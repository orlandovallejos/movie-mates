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
  DialogTitle,
} from '../common/Dialog';
import ListNameForm from '../common/ListNameForm';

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
  const isNew = name === undefined;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      {/* Radix gives the focus to the field and selects the name, so typing replaces it. */}
      <DialogContent sheet aria-describedby={undefined}>
        <DialogTitle>{isNew ? 'New list' : 'Rename list'}</DialogTitle>
        <ListNameForm
          name={name}
          submit={isNew ? 'Create' : 'Save'}
          taken={taken}
          onSave={onSave}
          cancel={
            <DialogClose asChild>
              <Button variant="quiet" className="max-sm:hidden">
                Cancel
              </Button>
            </DialogClose>
          }
        />
      </DialogContent>
    </Dialog>
  );
};

ListNameDialog.defaultProps = { name: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ListNameDialog;
