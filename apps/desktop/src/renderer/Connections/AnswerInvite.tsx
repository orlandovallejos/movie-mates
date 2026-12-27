/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Lock } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Avatar from '../common/Avatar';
import Button from '../common/Button';

type Props = {
  name: string;
  photo?: string;
  until: string;
  onAccept: () => void;
  onDecline: () => void;
};

/**
 * What an invite link opens: who sent it, what accepting means, and the two answers (INVITE-4). They have the same
 * size and look, and neither is chosen for you: you're never connected without agreeing.
 *
 * @param props - The `name` and `photo` of the person who sent it, all you may see of them (P4); the day it works
 *   `until`; `onAccept` and `onDecline`.
 * @returns The whole screen, without a sidebar: nothing else to do until you answer.
 * @example
 * <AnswerInvite name="Sam" until="Nov 17" onAccept={connect} onDecline={decline} />
 */
const AnswerInvite = ({ name, photo, until, onAccept, onDecline }: Props) => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center text-foreground">
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <Avatar name={name} photo={photo} isLarge />
      <h1 className="text-2xl font-semibold wrap-break-word">
        {name} wants to find things to watch with you
      </h1>
      <p className="text-base">
        You&apos;ll both see the titles you both like. Neither of you sees the
        rest of the other&apos;s Likes.
      </p>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Lock aria-hidden="true" className="size-4" />
        Your Likes stay private
      </p>
      <div className="grid w-full grid-cols-2 gap-3">
        <Button variant="quiet" onClick={onAccept}>
          Accept
        </Button>
        <Button variant="quiet" onClick={onDecline}>
          Decline
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Works once, until {until}.
      </p>
    </div>
  </main>
);

AnswerInvite.defaultProps = { photo: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default AnswerInvite;
