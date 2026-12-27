/* eslint-disable react/jsx-props-no-spreading -- the Controls panel's props go to DialogContent */
/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { Trash2 } from 'lucide-react';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Button from '../Button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './index';

const meta = preview.meta({
  component: DialogContent,
  // The parts inside aren't text, so the Controls panel can't edit them.
  argTypes: { children: { control: false } },
});

/** Closed: only the button that opens it shows. */
export const Closed = meta.story({
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Rename list</Button>
      </DialogTrigger>
      <DialogContent {...args}>
        <DialogTitle>Rename list</DialogTitle>
        <DialogDescription>Only you see its name.</DialogDescription>
      </DialogContent>
    </Dialog>
  ),
});

/** Open, with one action. */
export const OneAction = meta.story({
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>You&apos;ve reached 20 connections</DialogTitle>
          <DialogDescription>
            End one before you invite someone else.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button size="compact">OK</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
});

/** A question before deleting: it names the thing, Cancel comes first and has the focus, and the verb is on the button. */
export const TwoActions = meta.story({
  args: { showCloseButton: false },
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Delete &quot;Horror to watch alone&quot;?</DialogTitle>
          <DialogDescription>
            The list and its 12 titles will be deleted. Your Likes and your
            other lists stay as they are.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="quiet">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive">
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
});
