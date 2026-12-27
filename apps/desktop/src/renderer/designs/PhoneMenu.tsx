/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { LucideIcon } from 'lucide-react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { cn } from '../lib/utils';
import PhoneSheet from './PhoneSheet';

type Action = {
  destructive?: boolean;
  icon: LucideIcon;
  label: string;
  onSelect: () => void;
};

type Props = { actions: Action[]; title: string; onClose: () => void };

/**
 * Only for stories: how a menu looks on the phone, in a sheet at the bottom.
 *
 * @param props - The `title`, which says what the `actions` act on, and `onClose`.
 * @returns The open sheet.
 * @example
 * <PhoneMenu title="Night Shift" actions={[{ icon: X, label: 'Remove', onSelect: remove }]} onClose={close} />
 */
const PhoneMenu = ({ actions, title, onClose }: Props) => (
  <PhoneSheet title={title} onClose={onClose}>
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
  </PhoneSheet>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PhoneMenu;
