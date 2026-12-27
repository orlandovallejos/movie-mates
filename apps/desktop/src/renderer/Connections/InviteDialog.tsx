/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Check } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from '../common/Button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../common/Dialog';
import { MOST_INVITES } from '../lib/connectionLimits';

type Props = {
  isCopied?: boolean;
  link: string;
  until: string;
  waiting: number;
  onClose: () => void;
  onCopy?: () => void;
};

/**
 * The link that invites someone (INVITE-1). It says what the other person will see before you send it.
 *
 * @param props - The `link` and the day it works `until`; how many invites are `waiting`, with this one; `onCopy`, and whether it was just copied (`isCopied`); and
 *   `onClose`.
 * @returns The open dialog, a sheet at the bottom on the phone.
 * @example
 * <InviteDialog link="movie-mates.app/invite/Hx5nR8tq" until="Nov 21" waiting={3} onCopy={copy} onClose={close} />
 */
const InviteDialog = ({
  isCopied,
  link,
  until,
  waiting,
  onClose,
  onCopy,
}: Props) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent sheet>
      <DialogHeader className="text-left">
        <DialogTitle>Invite someone</DialogTitle>
        <DialogDescription>
          Send this link to the person you watch with. When they accept,
          you&apos;ll both see the titles you both like.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-wrap items-center gap-3">
        <span className="min-w-0 flex-1 rounded-sm border border-input px-3 py-3 text-base wrap-break-word text-foreground">
          {link}
        </span>
        <Button size="compact" onClick={onCopy}>
          {isCopied && <Check aria-hidden="true" />}
          {isCopied ? 'Copied' : 'Copy link'}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Works once, until {until}. Only your name and photo show.
      </p>
      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        <span className="text-sm text-muted-foreground">
          {waiting} of {MOST_INVITES} invites waiting
        </span>
        <DialogClose asChild>
          <Button variant="quiet">Done</Button>
        </DialogClose>
      </div>
    </DialogContent>
  </Dialog>
);

InviteDialog.defaultProps = { isCopied: false, onCopy: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default InviteDialog;
