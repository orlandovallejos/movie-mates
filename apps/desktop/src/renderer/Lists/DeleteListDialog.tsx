/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Trash2 } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from '../common/Button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../common/Dialog';

type Props = {
  count: number;
  name: string;
  onClose: () => void;
  onDelete: () => void;
};

/**
 * Asks before deleting a list with titles, which can't be undone (LIST-7). It says what goes and what stays. Cancel
 * has the focus, so Enter deletes nothing. An empty list is deleted without asking, with Undo.
 *
 * @param props - The list's `name`, how many titles it has (`count`), `onDelete` and `onClose`.
 * @returns The open dialog. The phone's app shows the system's alert with the same words instead.
 * @example
 * <DeleteListDialog name="Sunday films" count={9} onDelete={remove} onClose={close} />
 */
const DeleteListDialog = ({ count, name, onClose, onDelete }: Props) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent showCloseButton={false}>
      <DialogHeader>
        <DialogTitle className="leading-normal wrap-break-word">
          Delete &quot;{name}&quot;?
        </DialogTitle>
        <DialogDescription>
          The list and its {count === 1 ? 'title' : `${count} titles`} will be
          deleted. Your Likes and your other lists stay as they are.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="quiet">Cancel</Button>
        </DialogClose>
        <Button variant="destructive" onClick={onDelete}>
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default DeleteListDialog;
