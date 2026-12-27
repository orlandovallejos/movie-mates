/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Ellipsis, ListPlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { MovieItem } from '@movie-mates/core';
import preview from '#storybook/preview';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import IconButton from '../common/IconButton';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '../common/Menu';
import Message from '../designs/Message';
import PhoneMenu from '../designs/PhoneMenu';
import sampleTitles from '../designs/sampleTitles';
import ScreenFrame, { Size } from '../designs/ScreenFrame';
import DeleteListDialog from './DeleteListDialog';
import List from './List';
import ListNameDialog from './ListNameDialog';

const LONG = 'Horror to watch alone';

type Open = 'delete' | 'menu' | 'poster menu' | 'rename';
type Props = { count: number; name: string; open?: Open; size: Size };

/**
 * One list in the app's frame, with changes that live as long as the story.
 *
 * @param props - The frame's `size`, the list's `name`, how many titles it has (`count`), and what's `open` over it
 *   from the start.
 * @returns The whole window.
 * @example
 * <ListInApp size="desktop" name="Marvel" count={45} />
 */
const ListInApp = ({
  count,
  name: initialName,
  open: initial,
  size,
}: Props) => {
  const [name, setName] = React.useState(initialName);
  const [items, setItems] = React.useState(() => sampleTitles(count));
  const [before, setBefore] = React.useState<{
    items: MovieItem[];
    text: string;
  }>();
  const [likedIds, setLikedIds] = React.useState(['1', '4', '5', '10']);
  const [open, setOpen] = React.useState<Open | undefined>(initial);
  const isPhone = size === 'phone';

  /**
   * Closes whatever is open over the list.
   *
   * @example
   * close();
   */
  const close = () => setOpen(undefined);

  /**
   * Takes a title out of the list, and keeps what Undo needs.
   *
   * @param item - The title.
   * @example
   * remove(items[0]);
   */
  const remove = (item: MovieItem) => {
    setBefore({ items, text: `Removed ${item.title} from ${name}.` });
    setItems(items.filter(({ id }) => id !== item.id));
    close();
  };

  /**
   * Asks before deleting the list, unless it's empty: then there's nothing to lose, and Undo is enough (LIST-7).
   *
   * @example
   * askDelete();
   */
  const askDelete = () => {
    if (items.length > 0) {
      setOpen('delete');
      return;
    }
    setBefore({ items, text: `Deleted ${name}.` });
    close();
  };

  return (
    <ScreenFrame
      size={size}
      current={isPhone ? 'Likes' : 'Your lists'}
      message={
        before && (
          <Message
            action="Undo"
            onAction={() => {
              setItems(before.items);
              setBefore(undefined);
            }}
          >
            {before.text}
          </Message>
        )
      }
    >
      <List
        name={name}
        items={items}
        likedIds={likedIds}
        suggestions={sampleTitles(30)}
        suggestionsFrom={
          name === 'Watch later' ? 'Trending movies' : `For "${name}"`
        }
        onAdd={(item) => setItems([item])}
        onBack={fn()}
        onBrowse={fn()}
        onToggleLike={({ id }) =>
          setLikedIds(
            likedIds.includes(id)
              ? likedIds.filter((liked) => liked !== id)
              : [...likedIds, id]
          )
        }
        menu={
          isPhone ? (
            <IconButton
              icon={Ellipsis}
              label={`More about ${name}`}
              className="shadow-none"
              onClick={() => setOpen('menu')}
            />
          ) : (
            <Menu>
              <MenuTrigger asChild>
                <IconButton
                  icon={Ellipsis}
                  label={`More about ${name}`}
                  className="border border-input shadow-none"
                />
              </MenuTrigger>
              <MenuContent align="end">
                <MenuItem icon={Pencil} onSelect={() => setOpen('rename')}>
                  Rename
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon={Trash2} destructive onSelect={askDelete}>
                  Delete list
                </MenuItem>
              </MenuContent>
            </Menu>
          )
        }
        renderPosterMenu={
          isPhone
            ? undefined
            : (item) => (
                <Menu>
                  <MenuTrigger asChild>
                    <IconButton
                      icon={Ellipsis}
                      label={`More about ${item.title}`}
                      className="opacity-0 group-focus-within/poster:opacity-100 group-hover/poster:opacity-100 data-[state=open]:opacity-100"
                    />
                  </MenuTrigger>
                  <MenuContent align="start">
                    <MenuItem icon={X} onSelect={() => remove(item)}>
                      Remove from {name}
                    </MenuItem>
                    <MenuSeparator />
                    <MenuItem icon={Plus}>Add to Watch later</MenuItem>
                    <MenuItem icon={ListPlus}>Add to list…</MenuItem>
                  </MenuContent>
                </Menu>
              )
        }
      />
      {open === 'rename' && (
        <ListNameDialog
          name={name}
          taken={['Watch later', 'Binge-watch']}
          onClose={close}
          onSave={(newName) => {
            setName(newName);
            close();
          }}
        />
      )}
      {open === 'delete' && (
        <DeleteListDialog
          name={name}
          count={items.length}
          onClose={close}
          onDelete={close}
        />
      )}
      {open === 'menu' && (
        <PhoneMenu
          title={name}
          onClose={close}
          actions={[
            {
              icon: Pencil,
              label: 'Rename',
              onSelect: () => setOpen('rename'),
            },
            {
              icon: Trash2,
              label: 'Delete list',
              destructive: true,
              onSelect: askDelete,
            },
          ]}
        />
      )}
      {open === 'poster menu' && (
        <PhoneMenu
          title={items[1].title}
          onClose={close}
          actions={[
            {
              icon: X,
              label: `Remove from ${name}`,
              onSelect: () => remove(items[1]),
            },
            { icon: Plus, label: 'Add to Watch later', onSelect: close },
            { icon: ListPlus, label: 'Add to list…', onSelect: close },
          ]}
        />
      )}
    </ScreenFrame>
  );
};
ListInApp.defaultProps = { open: undefined };

const meta = preview.meta({
  component: ListInApp,
  args: { size: 'desktop', name: LONG, count: 12 },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});
const phone = {
  args: { size: 'phone' as const },
  globals: { viewport: { value: 'phone' } },
};

/** Each heart is the title's own Like: a list can hold titles you don't like. */
export const Desktop = meta.story();

/** The same, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web' },
  globals: { viewport: { value: 'web' } },
});

/** The name has its own line, so a long one can wrap. */
export const Phone = meta.story(phone);

/** What acts on the whole list. Deleting is last, after a line. */
export const ListMenu = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: `More about ${LONG}` })
    );
  },
});

/** The same, on the phone: a sheet. */
export const ListMenuPhone = meta.story({
  ...phone,
  args: { size: 'phone', open: 'menu' },
});

/** The menu of a poster, from the ⋯ that shows on hover and with the keyboard. Removing comes first here. */
export const PosterMenu = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'More about Night Shift' })
    );
  },
});

/** The same, on the phone, after a long press. */
export const PosterMenuPhone = meta.story({
  ...phone,
  args: { size: 'phone', open: 'poster menu' },
});

/** No question: the title leaves at once, and Undo brings it back. */
export const Removed = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'More about Night Shift' })
    );
    await userEvent.click(
      await within(document.body).findByRole('menuitem', { name: /^Remove/ })
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('Removed');
    // The keyboard goes on from the title that took its place.
    await expect(
      canvas.getByRole('link', { name: /^First Snow/ })
    ).toHaveFocus();
  },
});

/** It opens with the name selected, so typing replaces it. */
export const Rename = meta.story({ args: { open: 'rename' } });

/** The same, on the phone. */
export const RenamePhone = meta.story({
  ...phone,
  args: { size: 'phone', open: 'rename' },
});

/** A list with titles asks first. It says what goes and what stays. */
export const Delete = meta.story({ args: { open: 'delete' } });

/** The same, on the phone. Its app shows the system's own alert, with these words. */
export const DeletePhone = meta.story({
  ...phone,
  args: { size: 'phone', open: 'delete' },
});

/** Undo puts the title back in its place. */
export const Undone = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'More about Night Shift' })
    );
    await userEvent.click(
      await within(document.body).findByRole('menuitem', { name: /^Remove/ })
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(canvas.getAllByRole('listitem')[1]).toHaveTextContent(
      'Night Shift'
    );
  },
});

/** A new list: titles to start from, found by its name. */
export const Empty = meta.story({ args: { name: 'Marvel', count: 0 } });

/** Watch later on the first day. Its name says nothing to search for, so it suggests what's trending. */
export const EmptyPhone = meta.story({
  ...phone,
  args: { size: 'phone', name: 'Watch later', count: 0 },
});
