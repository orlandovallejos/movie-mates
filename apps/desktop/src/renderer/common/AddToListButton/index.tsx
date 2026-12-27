/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Check, ChevronDown, Plus } from 'lucide-react';
import { Popover } from 'radix-ui';

type Props = {
  children?: React.ReactNode;
  disabled?: boolean;
  isIn: boolean;
  listName: string;
  onChoose?: () => void;
  onToggle: () => void;
};

const PART =
  'cursor-pointer py-3 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-50';

/**
 * The title page's button for your own lists, in two parts (LIST-2): the main one adds to the list you used last, or
 * takes the title out of it, and the arrow opens all your lists.
 *
 * @param props - The last used list's name (`listName`) and whether the title `isIn` it; `onToggle`, for the main part;
 *   `children`, the AddToListSheet that the arrow opens in a panel, or `onChoose` where it opens in something else (the
 *   phone's sheet); and `disabled`, while the page loads or without a connection.
 * @returns Both buttons, in one border.
 * @example
 * <AddToListButton listName="Watch later" isIn={false} onToggle={add}><AddToListSheet … /></AddToListButton>
 */
const AddToListButton = ({
  children,
  disabled,
  isIn,
  listName,
  onChoose,
  onToggle,
}: Props) => {
  const Icon = isIn ? Check : Plus;
  const arrow = (
    <button
      type="button"
      aria-label="Choose a list"
      disabled={disabled}
      onClick={onChoose}
      className={`${PART} rounded-r-sm border-l border-muted-foreground px-3`}
    >
      <ChevronDown aria-hidden="true" className="size-4" />
    </button>
  );

  return (
    <Popover.Root>
      <Popover.Anchor asChild>
        <div className="flex rounded-sm border border-muted-foreground text-base text-foreground">
          <button
            type="button"
            disabled={disabled}
            onClick={onToggle}
            className={`${PART} flex flex-1 rounded-l-sm items-center justify-center gap-2 px-4`}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 wrap-break-word">
              {isIn ? 'In' : 'Add to'} {listName}
            </span>
          </button>
          {onChoose ? (
            arrow
          ) : (
            <Popover.Trigger asChild>{arrow}</Popover.Trigger>
          )}
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          aria-label="Add to list"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          // Esc in the name field only goes back to the lists.
          onEscapeKeyDown={(event) => {
            if (event.target instanceof HTMLInputElement && event.target.form)
              event.preventDefault();
          }}
          className="z-50 max-h-(--radix-popover-content-available-height) w-80 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none"
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

AddToListButton.defaultProps = {
  children: undefined,
  disabled: false,
  onChoose: undefined,
};

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default AddToListButton;
