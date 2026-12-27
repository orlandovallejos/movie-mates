/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Ellipsis } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import IconButton from '../common/IconButton';
import Connections, { type Connection } from '../Connections';
import Message from './Message';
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

type Props = {
  count?: number;
  invites?: boolean;
  size: Size;
};
type Result = { text: string; undo?: () => void };

/**
 * Only for stories: Connections in the app's frame, with changes that live as long as the story.
 *
 * @param props - The frame's `size`; how many connections there are (`count`); and whether there are
 *   `invites`.
 * @returns The whole window.
 * @example
 * <ConnectionsInApp size="desktop" />
 */
const ConnectionsInApp = ({ count, invites, size }: Props) => {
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
  const [sent, setSent] = React.useState(invites ? SENT : []);
  const [result, setResult] = React.useState<Result>();
  const isPhone = size === 'phone';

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
        onInvite={() => {}}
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
        renderMenu={(person) => (
          <IconButton
            icon={Ellipsis}
            label={`More about ${person.name}`}
            className="bg-transparent shadow-none"
          />
        )}
      />
    </ScreenFrame>
  );
};

ConnectionsInApp.defaultProps = {
  count: undefined,
  invites: true,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default ConnectionsInApp;
