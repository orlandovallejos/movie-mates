/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { userEvent, within } from 'storybook/test';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import Message from '../designs/Message';
import sampleTitles from '../designs/sampleTitles';
import ScreenFrame, { Size } from '../designs/ScreenFrame';
import ListNameDialog from './ListNameDialog';
import Lists, { OwnList } from './index';

const titles = sampleTitles(48);

/**
 * Makes one of the sample lists, with its own titles.
 *
 * @param name - The list's name, which is also its id.
 * @param from - Where its titles start in the sample titles.
 * @param count - How many it has.
 * @returns The list.
 * @example
 * list('Marvel', 0, 9).titles.length; // 9
 */
const list = (name: string, from: number, count: number): OwnList => ({
  id: name.toLowerCase().replace(/ /g, '-'),
  name,
  titles: titles.slice(from, from + count),
});

const LISTS = [
  list('Watch later', 0, 14),
  list('Horror to watch alone', 7, 12),
  list('Sunday films', 14, 9),
  list('Marvel', 3, 45),
  list('Binge-watch', 22, 2),
  list('Road trip', 0, 0),
];
const FIRST_DAY = [list('Watch later', 0, 0), list('Binge-watch', 0, 0)];

type Props = { deleted?: string; lists: OwnList[]; size: Size };

/**
 * Your lists in the app's frame. A new list lives as long as the story.
 *
 * @param props - The frame's `size`, the `lists` to start with, and the name of an empty list that was just
 *   `deleted`, which Undo brings back.
 * @returns The whole window.
 * @example
 * <ListsInApp size="phone" lists={LISTS} />
 */
const ListsInApp = ({ deleted, lists: initial, size }: Props) => {
  const [lists, setLists] = React.useState(initial);
  const [isNaming, setIsNaming] = React.useState(false);
  const [undo, setUndo] = React.useState(deleted);
  const isPhone = size === 'phone';

  return (
    <ScreenFrame
      size={size}
      current={isPhone ? 'Likes' : 'Your lists'}
      message={
        undo && (
          <Message
            action="Undo"
            onAction={() => {
              setLists([...lists, list(undo, 0, 0)]);
              setUndo(undefined);
            }}
          >
            {`Deleted "${undo}".`}
          </Message>
        )
      }
    >
      <Lists
        lists={lists}
        back={isPhone ? 'Likes' : undefined}
        onNewList={() => setIsNaming(true)}
      />
      {isNaming && (
        <ListNameDialog
          taken={lists.map(({ name }) => name)}
          onClose={() => setIsNaming(false)}
          onSave={(name) => {
            setLists([list(name, 0, 0), ...lists]);
            setIsNaming(false);
          }}
        />
      )}
    </ScreenFrame>
  );
};
ListsInApp.defaultProps = { deleted: undefined };

const meta = preview.meta({
  component: ListsInApp,
  args: { size: 'desktop', lists: LISTS },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});

/** The list you added to last comes first. */
export const Desktop = meta.story();

/** The same, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web' },
  globals: { viewport: { value: 'web' } },
});

/** Two cards a row. It opens from Likes, so Back goes there. */
export const Phone = meta.story({
  args: { size: 'phone' },
  globals: { viewport: { value: 'phone' } },
});

/** The first day: two lists, already there, still empty. */
export const FirstDayPhone = meta.story({
  args: { size: 'phone', lists: FIRST_DAY },
  globals: { viewport: { value: 'phone' } },
});

/** No lists, which only happens after deleting the first two as well. */
export const NoLists = meta.story({ args: { lists: [] } });

/** An empty list is deleted without asking. Back here, Undo brings it back. */
export const DeletedPhone = meta.story({
  args: { size: 'phone', lists: LISTS.slice(0, 5), deleted: 'Road trip' },
  globals: { viewport: { value: 'phone' } },
});

/** 100 lists: New list is off, and a line says why. */
export const Full = meta.story({
  args: {
    lists: Array.from({ length: 100 }, (_, i) =>
      list(`List ${i + 1}`, i % 9, 4)
    ),
  },
});

/**
 * Opens New list and types a name.
 *
 * @param canvasElement - The story's own element.
 * @param name - What to type.
 * @returns When it's typed.
 * @example
 * await nameNewList(canvasElement, 'Marvel');
 */
const nameNewList = async (canvasElement: HTMLElement, name: string) => {
  await userEvent.click(
    within(canvasElement).getByRole('button', { name: 'New list' })
  );
  // The dialog is drawn at the end of the page, outside the story's element.
  await userEvent.type(
    await within(document.body).findByLabelText('Name'),
    name
  );
};

/** New list asks only for a name. */
export const NewList = meta.story({
  play: ({ canvasElement }) => nameNewList(canvasElement, 'Rainy evenings'),
});

/** The same, on the phone: a sheet. The real one sits on top of the keyboard. */
export const NewListPhone = meta.story({
  args: { size: 'phone' },
  globals: { viewport: { value: 'phone' } },
  play: ({ canvasElement }) => nameNewList(canvasElement, 'Rainy evenings'),
});

/** Two lists can't have the same name, and capital letters don't make a difference. */
export const NameTaken = meta.story({
  play: ({ canvasElement }) => nameNewList(canvasElement, 'marvel'),
});
