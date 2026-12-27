/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import { Dialog, DialogContent, DialogTitle } from '../common/Dialog';

type Props = { children: React.ReactNode; title: string; onClose: () => void };

/**
 * Only for stories: the phone's sheet at the bottom. The real one is Sheet, in the phone's app (M9).
 *
 * @param props - The `title`, its content as `children`, and `onClose`.
 * @returns The open sheet.
 * @example
 * <PhoneSheet title="Add to list" onClose={close}>…</PhoneSheet>
 */
const PhoneSheet = ({ children, title, onClose }: Props) => (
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
      {children}
    </DialogContent>
  </Dialog>
);

/*------------------------------------------------*/
/* EXPORTS
/*------------------------------------------------*/
export default PhoneSheet;
