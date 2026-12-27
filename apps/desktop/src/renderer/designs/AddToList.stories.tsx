/*------------------------------------------------*/
/* LIBRARIES
/*------------------------------------------------*/
import React from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
/*------------------------------------------------*/
/* INTERNAL DEPENDENCIES
/*------------------------------------------------*/
import preview from '#storybook/preview';
import AddToListButton from '../common/AddToListButton';
import AddToListSheet from '../common/AddToListSheet';
import ListNameForm from '../common/ListNameForm';
import Message from './Message';
import PhoneSheet from './PhoneSheet';
import ScreenFrame, { type Size } from './ScreenFrame';

const NAMES = [
  'Watch later',
  'Horror to watch alone',
  'Sunday films',
  'Marvel',
  'Binge-watch',
];

type Result = { error?: boolean; text: string; retry: () => void };
type Props = { fails?: boolean; sheet?: 'lists' | 'name'; size: Size };

/**
 * Add to list in the app's frame, with changes that live as long as the story. The page around it is only a title:
 * the real one is the TitlePage design (#132).
 *
 * @param props - The frame's `size`; whether every change `fails`; and on the phone, the `sheet` that's open.
 * @returns The whole window.
 * @example
 * <AddToListInApp size="desktop" />
 */
const AddToListInApp = ({ fails, sheet: initial, size }: Props) => {
  const [lists, setLists] = React.useState(() =>
    NAMES.map((name) => ({ id: name, name }))
  );
  const [checkedIds, setCheckedIds] = React.useState(['Watch later']);
  const [lastUsed, setLastUsed] = React.useState('Watch later');
  const [result, setResult] = React.useState<Result>();
  const [sheet, setSheet] = React.useState(initial);
  const isPhone = size === 'phone';

  /**
   * Adds the title to a list or takes it out, and says so with Undo. When it fails, nothing changes, and the message
   * offers to try again.
   *
   * @param id - The list, which has its name as its id here.
   * @param checked - Whether the title goes in.
   * @example
   * toggle('Marvel', true);
   */
  const toggle = (id: string, checked: boolean) => {
    // The app ticks the box first and unticks it when the save fails. Here only the end is drawn.
    if (fails) {
      setResult({
        error: true,
        text: checked
          ? "Couldn't add to the list."
          : "Couldn't remove from the list.",
        retry: () => toggle(id, checked),
      });
      return;
    }
    setCheckedIds((ids) =>
      checked ? [...ids, id] : ids.filter((other) => other !== id)
    );
    if (checked) setLastUsed(id);
    setResult({
      text: `${checked ? 'Added to' : 'Removed from'} ${id}.`,
      retry: () => toggle(id, !checked),
    });
  };

  /**
   * Makes a list with the title in it.
   *
   * @param name - The new list's name.
   * @example
   * create('Cozy autumn');
   */
  const create = (name: string) => {
    if (fails) {
      setResult({
        error: true,
        text: "Couldn't create the list.",
        retry: () => create(name),
      });
      return;
    }
    setLists([{ id: name, name }, ...lists]);
    toggle(name, true);
  };

  const picker = (
    <AddToListSheet
      lists={lists}
      checkedIds={checkedIds}
      onCreate={create}
      onNewList={isPhone ? () => setSheet('name') : undefined}
      onToggle={toggle}
    />
  );

  const message = result && (
    <Message
      action={result.error ? 'Try again' : 'Undo'}
      error={result.error}
      onAction={result.retry}
    >
      {result.text}
    </Message>
  );

  return (
    <ScreenFrame size={size} current="Home" message={!sheet && message}>
      <div className="flex flex-col items-start gap-6 p-4 pt-16 text-foreground">
        <h1 className="text-3xl font-semibold">The Last Sunset</h1>
        <AddToListButton
          listName={lastUsed}
          isIn={checkedIds.includes(lastUsed)}
          onToggle={() => toggle(lastUsed, !checkedIds.includes(lastUsed))}
          onChoose={isPhone ? () => setSheet('lists') : undefined}
        >
          {picker}
        </AddToListButton>
      </div>
      {sheet === 'lists' && (
        <PhoneSheet
          title="Add to list"
          message={message}
          onClose={() => setSheet(undefined)}
        >
          {picker}
        </PhoneSheet>
      )}
      {sheet === 'name' && (
        <PhoneSheet
          title="New list"
          message={message}
          onClose={() => setSheet(undefined)}
        >
          <div className="px-3">
            <ListNameForm
              submit="Create and add"
              taken={lists.map(({ name }) => name)}
              onSave={(name) => {
                create(name);
                setSheet('lists');
              }}
            />
          </div>
        </PhoneSheet>
      )}
    </ScreenFrame>
  );
};
AddToListInApp.defaultProps = { fails: false, sheet: undefined };

/**
 * Opens the panel with all the lists.
 *
 * @param canvas - The story's queries.
 * @returns The panel's queries.
 * @example
 * const panel = await openPanel(canvas);
 */
const openPanel = async (canvas: ReturnType<typeof within>) => {
  // Radix draws the arrow again right after the first time, so a click that comes too early can miss it.
  await waitFor(async () => {
    const arrow = canvas.getByRole('button', { name: 'Choose a list' });
    if (arrow.getAttribute('aria-expanded') === 'false')
      await userEvent.click(arrow);
    await expect(arrow).toHaveAttribute('aria-expanded', 'true');
  });
  return within(
    await within(document.body).findByRole('dialog', { name: 'Add to list' })
  );
};

const meta = preview.meta({
  component: AddToListInApp,
  args: { size: 'desktop' },
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'desktop' } },
});
const phone = {
  args: { size: 'phone' as const },
  globals: { viewport: { value: 'phone' } },
};

/** Ticking adds at once, and the button now names that list. The panel stays open, to tick more. */
export const Added = meta.story({
  play: async ({ canvas }) => {
    const panel = await openPanel(canvas);
    const list = panel.getByRole('checkbox', { name: 'Sunday films' });
    await userEvent.click(list);
    await expect(list).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Added to Sunday films.'
    );
  },
});

/** The same, in a laptop's browser. */
export const Web = meta.story({
  args: { size: 'web' },
  globals: { viewport: { value: 'web' } },
  play: async ({ canvas }) => {
    await openPanel(canvas);
  },
});

/** New list becomes a field right there, so you don't lose your place. */
export const NewList = meta.story({
  play: async ({ canvas }) => {
    const panel = await openPanel(canvas);
    await userEvent.click(panel.getByRole('button', { name: 'New list' }));
    await userEvent.type(panel.getByLabelText('Name'), 'Cozy autumn');
  },
});

/** The save failed, so the list isn't ticked. */
export const Failed = meta.story({
  args: { fails: true },
  play: async ({ canvas }) => {
    const panel = await openPanel(canvas);
    const list = panel.getByRole('checkbox', { name: 'Horror to watch alone' });
    await userEvent.click(list);
    await expect(list).not.toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      "Couldn't add to the list."
    );
  },
});

/** On the phone, the arrow opens a sheet. */
export const Phone = meta.story({
  ...phone,
  args: { size: 'phone', sheet: 'lists' },
});

/** The message is in the sheet, so Undo is never behind it. */
export const AddedPhone = meta.story({
  ...phone,
  args: { size: 'phone', sheet: 'lists' },
  play: async () => {
    const sheet = within(document.body);
    await userEvent.click(
      await sheet.findByRole('checkbox', { name: 'Sunday films' })
    );
    await expect(sheet.getByRole('button', { name: 'Undo' })).toBeVisible();
  },
});

/** The save failed: Try again is right under the lists. */
export const FailedPhone = meta.story({
  ...phone,
  args: { size: 'phone', sheet: 'lists', fails: true },
  play: async () => {
    const sheet = within(document.body);
    await userEvent.click(
      await sheet.findByRole('checkbox', { name: 'Sunday films' })
    );
    await expect(sheet.getByRole('status')).toHaveTextContent(
      "Couldn't add to the list."
    );
  },
});

/** New list takes the sheet's place: never a sheet on a sheet. */
export const NewListPhone = meta.story({
  ...phone,
  args: { size: 'phone', sheet: 'name' },
});
