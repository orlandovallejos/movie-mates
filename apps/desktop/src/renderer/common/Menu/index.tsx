/* eslint-disable react/jsx-props-no-spreading -- each part passes Radix's props through, as shadcn's do */
/*
 * shadcn/ui's Dropdown Menu (new-york style), cut down to the five parts we use and changed for our tokens. Radix
 * brings the behavior: arrow keys move through it, Escape and a click outside close it, and the focus goes back to
 * the button that opened it. What we changed from shadcn's copy:
 *
 * - Names without "Dropdown", as in the component inventory.
 * - Our focus ring on the row the keyboard is on: the row's own color is too close to the menu's (A11Y-4).
 * - Our sizes: rows of 44 px (A11Y-7) with `text-base`, instead of `text-sm` with `py-1.5`.
 * - `destructive` instead of `variant="destructive"`: it's the only other look.
 * - No open and close animations, as in Dialog.
 * - Not modal: the page behind stays usable and visible to screen readers. As a modal, Radix hides the page with
 *   `aria-hidden` but leaves its buttons focusable, which fails our accessibility check.
 * - An action runs once the menu has closed and its button has the focus again. A dialog remembers what had the
 *   focus when it opened, to give it back: that must be the button, not a row that is gone.
 */
/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { DropdownMenu } from 'radix-ui';
import { LucideIcon } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

// The action that was chosen, until the menu has closed. Each menu has its own.
const ChosenAction = React.createContext<
  React.MutableRefObject<(() => void) | undefined>
>({ current: undefined });

/**
 * The menu's root: holds whether it's open, and shares it with its parts.
 *
 * @param props - Radix's Root props, such as `onOpenChange`.
 * @returns The menu's parts, with nothing drawn of its own.
 * @example
 * <Menu><MenuTrigger asChild>…</MenuTrigger><MenuContent>…</MenuContent></Menu>
 */
const Menu = (props: React.ComponentProps<typeof DropdownMenu.Root>) => {
  const chosen = React.useRef<() => void>();
  return (
    <ChosenAction.Provider value={chosen}>
      <DropdownMenu.Root modal={false} {...props} />
    </ChosenAction.Provider>
  );
};

/**
 * The menu's panel, which opens next to its button.
 *
 * @param props - Radix's Content props; a `className` wins over its own.
 * @returns The panel, at the end of the page.
 * @example
 * <Menu><MenuTrigger asChild>…</MenuTrigger><MenuContent>…</MenuContent></Menu>
 */
const MenuContent = ({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenu.Content>) => {
  const chosen = React.useContext(ChosenAction);
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        sideOffset={4}
        collisionPadding={8}
        className={cn(
          'z-50 max-h-(--radix-dropdown-menu-content-available-height) max-w-xs min-w-56 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg',
          className
        )}
        onCloseAutoFocus={() => {
          // React shows what the action changed after Radix has moved the focus, which is right after this.
          chosen.current?.();
          chosen.current = undefined;
        }}
        {...props}
      />
    </DropdownMenu.Portal>
  );
};

type ItemProps = {
  children: React.ReactNode;
  destructive?: boolean;
  icon: LucideIcon;
  onSelect?: () => void;
};

/**
 * One action of the menu: an icon and its name.
 *
 * @param props - The `icon`, the name as `children`, `onSelect`, called once the menu has closed, and
 *   whether it's `destructive`, which colors it.
 * @returns A row.
 * @example
 * <MenuItem icon={Trash2} destructive onSelect={askToDelete}>Delete list</MenuItem>
 */
const MenuItem = ({
  children,
  destructive,
  icon: Icon,
  onSelect,
}: ItemProps) => {
  const chosen = React.useContext(ChosenAction);
  return (
    <DropdownMenu.Item
      onSelect={() => {
        chosen.current = onSelect;
      }}
      className={cn(
        'flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 py-2 text-base -outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        destructive && 'text-destructive data-highlighted:text-destructive'
      )}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 wrap-break-word">{children}</span>
    </DropdownMenu.Item>
  );
};
MenuItem.defaultProps = { destructive: false, onSelect: undefined };

/**
 * A line between two groups of actions.
 *
 * @returns The line.
 * @example
 * <MenuSeparator />
 */
const MenuSeparator = () => (
  <DropdownMenu.Separator className="my-1 h-px bg-border" />
);

const MenuTrigger = DropdownMenu.Trigger;

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger };
