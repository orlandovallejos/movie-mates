/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Check, Plus } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { MOST_LISTS } from '../../lib/listLimits';
import Button from '../Button';
import ListNameForm from '../ListNameForm';

type Props = {
  checkedIds: string[];
  lists: { id: string; name: string }[];
  onCreate: (name: string) => void;
  onNewList?: () => void;
  onToggle: (id: string, checked: boolean) => void;
};

/**
 * Picks which of your lists a title is in (LIST-2): New list, and a checkbox for each list. Ticking adds and
 * unticking removes at once, so there's no Save. It's the content only: AddToListButton puts it in a panel, and the
 * phone in a sheet.
 *
 * @param props - Your `lists`, the one you added to last first; `checkedIds`, the lists that have the title;
 *   `onToggle`, called with a list's id and whether it's ticked now; and `onCreate`, called with the name of a new list,
 *   which gets the title too. The phone passes `onNewList` to ask for the name in the sheet instead of here.
 * @returns The rows. They keep the order they had when it opened, so none moves while you tick.
 * @example
 * <AddToListSheet lists={lists} checkedIds={['1']} onToggle={toggle} onCreate={create} />
 */
const AddToListSheet = ({
  checkedIds,
  lists,
  onCreate,
  onNewList,
  onToggle,
}: Props) => {
  const [order] = React.useState(() => lists.map(({ id }) => id));
  const [isNaming, setIsNaming] = React.useState(false);
  const field = React.useRef<HTMLInputElement>(null);
  const newList = React.useRef<HTMLButtonElement>(null);
  const isFull = lists.length >= MOST_LISTS;
  // A list made since it opened isn't in the order (-1), so it goes first.
  const rows = [...lists].sort(
    (a, b) => order.indexOf(a.id) - order.indexOf(b.id)
  );

  // The row and the field take each other's place, so the focus goes from one to the other.
  const wasNaming = React.useRef(false);
  React.useEffect(() => {
    if (isNaming) field.current?.focus();
    else if (wasNaming.current) newList.current?.focus();
    wasNaming.current = isNaming;
  }, [isNaming]);

  return (
    <div className="flex min-h-0 flex-col gap-1">
      {isNaming ? (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- only listens to Esc from the field inside
        <div
          className="p-3"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setIsNaming(false);
          }}
        >
          <ListNameForm
            ref={field}
            submit="Create"
            taken={lists.map(({ name }) => name)}
            onSave={(name) => {
              onCreate(name);
              setIsNaming(false);
            }}
            cancel={
              <Button variant="quiet" onClick={() => setIsNaming(false)}>
                Cancel
              </Button>
            }
          />
        </div>
      ) : (
        <button
          ref={newList}
          type="button"
          disabled={isFull}
          onClick={onNewList ?? (() => setIsNaming(true))}
          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-base hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-50"
        >
          <Plus aria-hidden="true" className="size-5 shrink-0" />
          New list
        </button>
      )}
      {isFull && (
        <p className="px-3 pb-2 text-sm text-muted-foreground">
          You&apos;ve reached {MOST_LISTS} lists.
        </p>
      )}
      <fieldset
        aria-label="Your lists"
        className="max-h-80 overflow-y-auto border-t border-border p-1"
      >
        {rows.map(({ id, name }) => (
          <label
            key={id}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2 py-2 text-base hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-ring"
          >
            <span className="relative flex shrink-0">
              <input
                type="checkbox"
                checked={checkedIds.includes(id)}
                onChange={(event) => onToggle(id, event.target.checked)}
                className="peer size-5 cursor-pointer appearance-none rounded-sm border border-input outline-none checked:border-primary checked:bg-primary"
              />
              <Check
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 m-auto size-4 text-primary-foreground opacity-0 peer-checked:opacity-100"
              />
            </span>
            <span className="min-w-0 wrap-break-word">{name}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
};

AddToListSheet.defaultProps = { onNewList: undefined };

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default AddToListSheet;
