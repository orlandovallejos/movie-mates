/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Plus, Users } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import BackButton from '../common/BackButton';
import Button from '../common/Button';
import ConnectionCard from '../common/ConnectionCard';
import EmptyState from '../common/EmptyState';
import useLostFocus from '../lib/useLostFocus';

/*
 * The design of Connections (#133). No route opens it yet: M7 gives it the people.
 */

export type Connection = {
  href: string;
  id: string;
  isMuted?: boolean;
  matches: number;
  name: string;
  photo?: string;
  since: string;
};
export type ReceivedInvite = {
  id: string;
  name: string;
  photo?: string;
  until: string;
};
export type SentInvite = {
  id: string;
  link: string;
  made: string;
  until: string;
};

// The most connections, and the most invites waiting at a time (CONN-1, INVITE-1).
const MOST_CONNECTIONS = 20;
const MOST_INVITES = 5;

type SectionProps = { children: React.ReactNode; count?: string; name: string };

/**
 * A heading and the people under it.
 *
 * @param props - The section's `name`, the `count` at the right, if any, and its ConnectionCards as `children`.
 * @returns The section.
 * @example
 * <Section name="Pending invites" count="2 of 5">…</Section>
 */
const Section = ({ children, count, name }: SectionProps) => (
  <section aria-label={name}>
    <div className="mb-3 flex items-baseline justify-between">
      <h2 className="text-lg font-semibold text-foreground">{name}</h2>
      {count && <span className="text-sm text-muted-foreground">{count}</span>}
    </div>
    <ul className="divide-y divide-border rounded-lg border border-border bg-card">
      {children}
    </ul>
  </section>
);
Section.defaultProps = { count: undefined };

type Props = {
  back?: string;
  connections: Connection[];
  received: ReceivedInvite[];
  sent: SentInvite[];
  onAccept: (invite: ReceivedInvite) => void;
  onBack?: () => void;
  onCopy: (invite: SentInvite) => void;
  onDecline: (invite: ReceivedInvite) => void;
  onInvite: () => void;
  onRevoke: (invite: SentInvite) => void;
  renderMenu: (connection: Connection) => React.ReactNode;
};

/**
 * The people you match with: invites waiting for your answer, your connections, and the invites you sent. An invite
 * you sent never says that it was opened or declined (P3).
 *
 * @param props - The invites for you (`received`), with `onAccept` and `onDecline`; your `connections`, each with
 *   the address of its shared list (`href`), and
 *   `renderMenu` for the ⋯ of each; the invites you `sent`, with `onCopy` and `onRevoke`; `onInvite`, for Invite
 *   someone; and on the phone, `back`, the name of the screen before this one, with `onBack`.
 * @returns The screen, without the sidebar or the tab bar around it.
 * @example
 * <Connections connections={people} received={[]} sent={[]} … />
 */
const Connections = ({
  back,
  connections,
  received,
  sent,
  onAccept,
  onBack,
  onCopy,
  onDecline,
  onInvite,
  onRevoke,
  renderMenu,
}: Props) => {
  const isFull = connections.length >= MOST_CONNECTIONS;
  const limitId = React.useId();
  const heading = React.useRef<HTMLHeadingElement>(null);
  const isFocusLost = useLostFocus();

  // An invite that is answered or revoked, or a connection that ends, takes its buttons with it.
  React.useEffect(() => {
    if (isFocusLost()) heading.current?.focus();
  }, [connections, received, sent, isFocusLost]);

  const invite = (
    <Button
      size="compact"
      disabled={isFull}
      aria-describedby={isFull ? limitId : undefined}
      onClick={onInvite}
    >
      <Plus aria-hidden="true" />
      Invite someone
    </Button>
  );

  return (
    <div className="@container">
      <div className="flex max-w-4xl flex-col gap-8 px-4 pt-4 pb-8 @2xl:px-page @2xl:pt-8">
        <header>
          {back && <BackButton onClick={onBack}>{back}</BackButton>}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1
              ref={heading}
              tabIndex={-1}
              className="text-2xl font-semibold text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Connections
            </h1>
            {connections.length > 0 && invite}
          </div>
          {isFull && (
            <p id={limitId} className="mt-3 text-sm text-muted-foreground">
              You&apos;ve reached {MOST_CONNECTIONS} connections. End one to
              invite someone new.
            </p>
          )}
        </header>
        {received.length > 0 && (
          <Section name="Invites for you">
            {received.map((from) => (
              <ConnectionCard
                key={from.id}
                name={from.name}
                photo={from.photo}
                title={`${from.name} wants to find things to watch with you`}
                detail={`Works until ${from.until}`}
                wraps
              >
                {/* The same look for both: neither answer is the one we'd like you to give (INVITE-4). */}
                <Button variant="quiet" onClick={() => onAccept(from)}>
                  Accept<span className="sr-only"> {from.name}</span>
                </Button>
                <Button variant="quiet" onClick={() => onDecline(from)}>
                  Decline<span className="sr-only"> {from.name}</span>
                </Button>
              </ConnectionCard>
            ))}
          </Section>
        )}
        {connections.length === 0 ? (
          <EmptyState
            picture={
              <span className="flex size-24 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <Users className="size-10" />
              </span>
            }
            action={invite}
          >
            Invite the person you watch with. You&apos;ll see what you both want
            to watch.
          </EmptyState>
        ) : (
          <Section
            name="Connections"
            count={isFull ? `${connections.length} of ${MOST_CONNECTIONS}` : ''}
          >
            {connections.map((person) => (
              <ConnectionCard
                key={person.id}
                name={person.name}
                title={person.name}
                photo={person.photo}
                href={person.href}
                isMuted={person.isMuted}
                detail={`Connected since ${person.since} · ${person.matches} ${person.matches === 1 ? 'match' : 'matches'}`}
              >
                {renderMenu(person)}
              </ConnectionCard>
            ))}
          </Section>
        )}
        {sent.length > 0 && (
          <Section
            name="Pending invites"
            count={`${sent.length} of ${MOST_INVITES}`}
          >
            {sent.map((to) => (
              <ConnectionCard
                key={to.id}
                title={`Until ${to.until}`}
                detail={`Made ${to.made} · ${to.link}`}
                wraps
              >
                <Button variant="quiet" onClick={() => onCopy(to)}>
                  Copy link<span className="sr-only"> made {to.made}</span>
                </Button>
                <Button variant="quiet" onClick={() => onRevoke(to)}>
                  Revoke<span className="sr-only"> link made {to.made}</span>
                </Button>
              </ConnectionCard>
            ))}
          </Section>
        )}
      </div>
    </div>
  );
};

Connections.defaultProps = { back: undefined, onBack: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default Connections;
