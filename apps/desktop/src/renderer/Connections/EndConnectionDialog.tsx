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
  matches: number;
  name: string;
  watched: number;
  onClose: () => void;
  onEnd: () => void;
};

/**
 * Asks before ending a connection, which can't be undone (CONN-3). It says that the shared list goes for both, and
 * what stays. Cancel has the focus, so Enter ends nothing.
 *
 * @param props - The other person's `name`; how many `matches` you share and how many you `watched`; `onEnd` and
 *   `onClose`.
 * @returns The open dialog. The phone's app shows the system's alert with the same words instead.
 * @example
 * <EndConnectionDialog name="Sam" matches={12} watched={3} onEnd={end} onClose={close} />
 */
const EndConnectionDialog = ({
  matches,
  name,
  watched,
  onClose,
  onEnd,
}: Props) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent showCloseButton={false}>
      <DialogHeader>
        <DialogTitle className="leading-normal wrap-break-word">
          End your connection with {name}?
        </DialogTitle>
        <DialogDescription>
          Your shared list ({matches} {matches === 1 ? 'match' : 'matches'},{' '}
          {watched} watched) is deleted for both of you. Your Likes and your
          lists stay.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="quiet">Cancel</Button>
        </DialogClose>
        <Button variant="destructive" onClick={onEnd}>
          <Trash2 aria-hidden="true" />
          End connection
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default EndConnectionDialog;
