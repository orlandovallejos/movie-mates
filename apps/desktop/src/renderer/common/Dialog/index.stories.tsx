/* eslint-disable react/jsx-props-no-spreading -- the Controls panel's props go to DialogContent */
/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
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
        <DialogDescription>Everyone in it sees the new name.</DialogDescription>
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
          <DialogTitle>List shared</DialogTitle>
          <DialogDescription>
            Everyone in your connection can see it now.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
});

/** A question: it names the thing, Cancel comes first and has the focus, and the verb is on the button. */
export const TwoActions = meta.story({
  args: { showCloseButton: false },
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Delete Watch later?</DialogTitle>
          <DialogDescription>Its 12 titles go too.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outlined">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
});
