/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { LucideIcon } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../lib/utils';
import { Dialog, DialogContent, DialogTitle } from '../common/Dialog';

type Action = {
  destructive?: boolean;
  icon: LucideIcon;
  label: string;
  onSelect: () => void;
};

type Props = { actions: Action[]; title: string; onClose: () => void };

/**
 * Only for stories: how a menu looks on the phone, a sheet at the bottom. The real one is Sheet, in the phone's app
 * (M9).
 *
 * @param props - The `title`, which says what the `actions` act on, and `onClose`.
 * @returns The open sheet.
 * @example
 * <PhoneMenu title="Night Shift" actions={[{ icon: X, label: 'Remove', onSelect: remove }]} onClose={close} />
 */
const PhoneMenu = ({ actions, title, onClose }: Props) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent
      sheet
      aria-describedby={undefined}
      showCloseButton={false}
      className="gap-2 px-4 pt-3 pb-8"
    >
      <span
        aria-hidden="true"
        className="mx-auto h-1 w-10 rounded-full bg-input"
      />
      <DialogTitle className="px-3 py-2 leading-normal">{title}</DialogTitle>
      {actions.map(({ destructive, icon: Icon, label, onSelect }) => (
        <button
          key={label}
          type="button"
          onClick={onSelect}
          className={cn(
            'flex min-h-12 cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-base focus-visible:outline-2 focus-visible:outline-ring',
            destructive && 'text-destructive'
          )}
        >
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          {label}
        </button>
      ))}
    </DialogContent>
  </Dialog>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PhoneMenu;
