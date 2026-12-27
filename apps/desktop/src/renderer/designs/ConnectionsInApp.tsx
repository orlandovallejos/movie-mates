/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Bell, BellOff, Blend, Ellipsis, Trash2 } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import IconButton from '../common/IconButton';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '../common/Menu';
import Connections, { type Connection } from '../Connections';
import EndConnectionDialog from '../Connections/EndConnectionDialog';
import InviteDialog from '../Connections/InviteDialog';
import Message from './Message';
import PhoneMenu from './PhoneMenu';
import ScreenFrame, { type Size } from './ScreenFrame';

const PEOPLE: Connection[] = [
  { id: 'sam', href: '#sam', name: 'Sam', since: 'March', matches: 12 },
  { id: 'jo', href: '#jo', name: 'Jo', since: 'November', matches: 5 },
  {
    id: 'robin',
    href: '#robin',
    name: 'Robin',
    since: 'June',
    matches: 3,
    isMuted: true,
  },
];
const SENT = [
  { id: '1', link: '…/7Kp2xQ9m', made: 'Nov 10', until: 'Nov 17' },
  { id: '2', link: '…/Qm3v8Lr2', made: 'Nov 12', until: 'Nov 19' },
];

// The invite that Invite someone makes. It waits with the others as soon as its link exists.
const NEW_INVITE = {
  id: '3',
  link: '…/Hx5nR8tq',
  made: 'Nov 14',
  until: 'Nov 21',
};

type Open = { person: Connection; what: 'end' | 'menu' } | 'invite';
type Props = {
  count?: number;
  invites?: boolean;
  open?: 'end' | 'invite' | 'menu';
  size: Size;
};
type Result = { text: string; undo?: () => void };

/**
 * Only for stories: Connections in the app's frame, with changes that live as long as the story.
 *
 * @param props - The frame's `size`; how many connections there are (`count`); whether there are `invites`; and
 *   what's `open` from the start, about Sam.
 * @returns The whole window.
 * @example
 * <ConnectionsInApp size="desktop" />
 */
const ConnectionsInApp = ({ count, invites, open: initial, size }: Props) => {
  const [people, setPeople] = React.useState(() =>
    Array.from(
      { length: count ?? PEOPLE.length },
      (_, i): Connection =>
        PEOPLE[i] ?? {
          id: `${i}`,
          href: `#${i}`,
          name: ['Dev', 'Lee', 'Mia', 'Noor'][i % 4],
          since: 'October',
          matches: 2,
        }
    )
  );
  const [received, setReceived] = React.useState(
    invites ? [{ id: 'priya', name: 'Priya', until: 'Nov 17' }] : []
  );
  const [sent, setSent] = React.useState(() => [
    ...(initial === 'invite' ? [NEW_INVITE] : []),
    ...(invites ? SENT : []),
  ]);
  const [result, setResult] = React.useState<Result>();
  const [open, setOpen] = React.useState<Open | undefined>(
    initial === 'end' || initial === 'menu'
      ? { person: PEOPLE[0], what: initial }
      : initial
  );
  const [isCopied, setIsCopied] = React.useState(false);
  const isPhone = size === 'phone';

  /**
   * Closes whatever is open.
   *
   * @example
   * close();
   */
  const close = () => setOpen(undefined);

  /**
   * What one connection's menu offers.
   *
   * @param person - The connection.
   * @returns The actions: the last one ends the connection.
   * @example
   * actionsFor(people[0]).at(-1)?.label; // 'End connection…'
   */
  const actionsFor = (person: Connection) => [
    { icon: Blend, label: 'See your matches', onSelect: close },
    {
      icon: person.isMuted ? Bell : BellOff,
      label: person.isMuted ? 'Unmute' : 'Mute',
      onSelect: () => {
        setPeople(
          people.map((other) =>
            other.id === person.id
              ? { ...other, isMuted: !other.isMuted }
              : other
          )
        );
        close();
      },
    },
    {
      icon: Trash2,
      label: 'End connection…',
      destructive: true,
      onSelect: () => setOpen({ person, what: 'end' }),
    },
  ];

  return (
    <ScreenFrame
      size={size}
      current={isPhone ? 'Matches' : 'Connections'}
      message={
        result && (
          <Message action={result.undo && 'Undo'} onAction={result.undo}>
            {result.text}
          </Message>
        )
      }
    >
      <Connections
        back={isPhone ? 'Matches' : undefined}
        connections={people}
        received={received}
        sent={sent}
        onAccept={({ id, name }) => {
          setReceived([]);
          setPeople([
            { id, href: `#${id}`, name, since: 'today', matches: 5 },
            ...people,
          ]);
        }}
        onCopy={() => setResult({ text: 'Link copied.' })}
        onDecline={({ name }) => {
          setReceived([]);
          setResult({ text: `Declined. ${name} won't be told.` });
        }}
        onInvite={() => {
          setIsCopied(false);
          setSent([
            NEW_INVITE,
            ...sent.filter(({ id }) => id !== NEW_INVITE.id),
          ]);
          setOpen('invite');
        }}
        onRevoke={({ id }) => {
          setSent(sent.filter((invite) => invite.id !== id));
          setResult({
            text: 'Invite revoked.',
            undo: () => {
              setSent(sent);
              setResult(undefined);
            },
          });
        }}
        renderMenu={(person) => {
          const button = (
            <IconButton
              icon={Ellipsis}
              label={`More about ${person.name}`}
              className="bg-transparent shadow-none"
            />
          );
          return isPhone ? (
            React.cloneElement(button, {
              onClick: () => setOpen({ person, what: 'menu' }),
            })
          ) : (
            <Menu>
              <MenuTrigger asChild>{button}</MenuTrigger>
              <MenuContent align="end">
                {actionsFor(person).map(
                  ({ destructive, icon, label, onSelect }) => (
                    <React.Fragment key={label}>
                      {destructive && <MenuSeparator />}
                      <MenuItem
                        icon={icon}
                        destructive={destructive}
                        onSelect={onSelect}
                      >
                        {label}
                      </MenuItem>
                    </React.Fragment>
                  )
                )}
              </MenuContent>
            </Menu>
          );
        }}
      />
      {open === 'invite' && (
        <InviteDialog
          link="movie-mates.app/invite/Hx5nR8tq"
          until="Nov 21"
          isCopied={isCopied}
          waiting={sent.length}
          onClose={close}
          onCopy={() => setIsCopied(true)}
        />
      )}
      {typeof open === 'object' && open.what === 'menu' && (
        <PhoneMenu
          title={open.person.name}
          actions={actionsFor(open.person)}
          onClose={close}
        />
      )}
      {typeof open === 'object' && open.what === 'end' && (
        <EndConnectionDialog
          name={open.person.name}
          matches={open.person.matches}
          watched={3}
          onClose={close}
          onEnd={() => {
            setPeople(people.filter(({ id }) => id !== open.person.id));
            setResult({
              text: `Your connection with ${open.person.name} has ended.`,
            });
            close();
          }}
        />
      )}
    </ScreenFrame>
  );
};

ConnectionsInApp.defaultProps = {
  count: undefined,
  invites: true,
  open: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ConnectionsInApp;
