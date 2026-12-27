/* eslint-disable react/jsx-props-no-spreading -- each part passes Radix's props through, as shadcn's do */
/*
 * shadcn/ui's Dialog (new-york style, shadcn 4.24), copied with `npx shadcn add dialog --view` and changed for
 * our tokens. Radix brings the behavior: focus moves in and stays in, Escape and a click outside close it,
 * the page behind can't scroll, and screen readers hear the title. What we changed from shadcn's copy:
 *
 * - Arbitrary values (#130): centering with `top-1/2 -translate-y-1/2` and `inset-x-4 mx-auto` instead of
 *   `top-[50%]`, `translate-x-[-50%]` and `max-w-[calc(100%-2rem)]`.
 * - Colors: `bg-overlay` (our scrim role) instead of `bg-black/50`; `bg-popover`, `text-popover-foreground`
 *   and `border-border` for the panel.
 * - The scrim is `app-region-no-drag`, so a click on it under the app bar closes the dialog instead of
 *   dragging the window.
 * - No open and close animations yet: they need the tw-animate-css plugin, and principle 7 asks for few.
 * - Our focus ring (ADR 5) on the close button (`focus-visible:outline-*` instead of `focus:ring-*`), and
 *   `rounded-sm` instead of `rounded-xs`, which our radius scale doesn't have. It also has `cursor-pointer`,
 *   and its icon is `aria-hidden`. shadcn's `data-[state=open]` colors on it are dropped: the button
 *   only shows while the dialog is open, so they always applied.
 * - `gap-3` between DialogFooter's buttons instead of `gap-2`, so the focus ring on one doesn't touch the next.
 * - DialogFooter has no `showCloseButton`: a dialog's own words are clearer than "Close". Put
 *   `<DialogClose asChild><Button variant="quiet">Cancel</Button></DialogClose>` in it.
 * - A `sheet` prop on DialogContent (#133): on a narrow window, the panel is a sheet at the bottom.
 * - The focus goes back to what had it when the dialog opened (#133). Radix gives it back only to a DialogTrigger, and
 *   most of our dialogs are opened by a screen, with `open`.
 *
 * The file is ours now (ADR 5). To compare with a newer shadcn version, run
 * `npx shadcn add dialog --view` in apps/desktop.
 */
/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import * as React from 'react';
import { XIcon } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../../lib/utils';

/**
 * The dialog's root: holds whether it's open, and shares it with its parts.
 *
 * @param props - Radix's Root props: `open` and `onOpenChange` to control it, or `defaultOpen`.
 * @returns The dialog's parts, with nothing drawn of its own.
 * @example
 * <Dialog open={open} onOpenChange={setOpen}>…</Dialog>
 */
function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

/**
 * The button that opens the dialog. With `asChild`, it makes its child the button instead.
 *
 * @param props - Radix's Trigger props.
 * @returns A button that opens the dialog.
 * @example
 * <DialogTrigger asChild><Button>Play trailer</Button></DialogTrigger>
 */
function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

/**
 * Draws its children at the end of `<body>`, over the rest of the page.
 *
 * @param props - Radix's Portal props.
 * @returns The children, moved to the end of the page.
 * @example
 * <DialogPortal><DialogOverlay /></DialogPortal>
 */
function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

/**
 * A button that closes the dialog. With `asChild`, it makes its child the button instead.
 *
 * @param props - Radix's Close props.
 * @returns A button that closes the dialog.
 * @example
 * <DialogClose asChild><Button variant="quiet">Cancel</Button></DialogClose>
 */
function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

/**
 * The scrim behind the dialog: it dims the page, and a click on it closes the dialog.
 *
 * @param props - Radix's Overlay props; a `className` wins over its own.
 * @returns A full-window scrim.
 * @example
 * <DialogOverlay /> // DialogContent draws one already
 */
function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        'fixed inset-0 z-50 bg-overlay app-region-no-drag',
        className
      )}
      {...props}
    />
  );
}

/**
 * The dialog's panel, centered over the scrim, with a close button in its corner.
 *
 * @param props - Radix's Content props; `showCloseButton` (true by default) shows the ✕ button; `sheet` puts it at
 *   the bottom of a narrow window, as the phone's bottom sheet; and a `className` wins over its own (`max-w-4xl`
 *   for a wider dialog).
 * @returns The scrim and the panel, at the end of the page.
 * @example
 * <DialogContent>
 *   <DialogTitle>Delete Watch later?</DialogTitle>
 * </DialogContent>
 */
function DialogContent({
  className,
  children,
  sheet = false,
  showCloseButton = true,
  onCloseAutoFocus,
  onOpenAutoFocus,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  sheet?: boolean;
  showCloseButton?: boolean;
}) {
  const openedFrom = React.useRef<Element | null>(null);
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'fixed inset-x-4 top-1/2 z-50 mx-auto grid max-w-lg -translate-y-1/2 gap-4 rounded-lg border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none',
          sheet &&
            'max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:max-h-5/6 max-sm:translate-y-0 max-sm:overflow-y-auto max-sm:rounded-b-none max-sm:border-b-0',
          className
        )}
        onOpenAutoFocus={(event) => {
          openedFrom.current = document.activeElement;
          onOpenAutoFocus?.(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (
            !event.defaultPrevented &&
            openedFrom.current instanceof HTMLElement
          )
            openedFrom.current.focus();
        }}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="absolute top-4 right-4 flex cursor-pointer rounded-sm opacity-70 outline-offset-2 transition-opacity duration-fast hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon aria-hidden="true" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

// The repo's lint rule asks for defaultProps (react/require-default-props), as MovieView's Header has.
DialogContent.defaultProps = {
  sheet: false,
  showCloseButton: true,
};

/**
 * The top of the panel: the title and the description, stacked.
 *
 * @param props - Anything a `<div>` takes; a `className` wins over its own.
 * @returns A column for the title and description.
 * @example
 * <DialogHeader><DialogTitle>Edit profile</DialogTitle></DialogHeader>
 */
function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-2 text-center sm:text-left', className)}
      {...props}
    />
  );
}

/**
 * The bottom of the panel: its buttons, at the right on wide windows, stacked on narrow ones.
 *
 * @param props - Anything a `<div>` takes; a `className` wins over its own.
 * @returns A row for the dialog's buttons.
 * @example
 * <DialogFooter><Button size="compact">Save</Button></DialogFooter>
 */
function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        'flex flex-col-reverse gap-3 sm:flex-row sm:justify-end',
        className
      )}
      {...props}
    />
  );
}

/**
 * The dialog's title. Screen readers read it when the dialog opens, so every dialog needs one: wrap it in
 * a visually hidden element (`className="sr-only"`) when it shouldn't show.
 *
 * @param props - Radix's Title props; a `className` wins over its own.
 * @returns A heading, linked to the panel as its name.
 * @example
 * <DialogTitle>Delete Watch later?</DialogTitle>
 */
function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('text-lg leading-none font-semibold', className)}
      {...props}
    />
  );
}

/**
 * A sentence under the title, read after it by screen readers.
 *
 * @param props - Radix's Description props; a `className` wins over its own.
 * @returns A paragraph, linked to the panel as its description.
 * @example
 * <DialogDescription>Its 12 titles go too.</DialogDescription>
 */
function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
