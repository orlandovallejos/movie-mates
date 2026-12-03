// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// The second half of likes-and-lists.excalidraw (#158): Your lists, one list, removing, renaming and
// deleting, and an empty list with its suggestions. likes.js calls drawLists after its own frames. The New
// list dialog and the delete confirmation are drawn in shell.excalidraw, so they are linked, not redrawn.
import { C } from './lib';
import * as ui from './ui';
import { desktopApp, listFilters, pageTitle, phoneApp } from './frames';
import { cutRow, phoneGrid } from './browse';

/** Your lists, newest change first (LIST-3): name, count, and how many posters the collage has. */
const YOUR_LISTS = [
  ['Sunday films', '9 titles', 4],
  ['Horror to watch alone', '12 titles', 4],
  ['Watch later', '14 titles', 4],
  ['Binge-watch', '6 titles', 4],
  ['Marvel', '1,000 titles · Full', 4],
];

/** A new account's lists (LIST-10). */
const STARTER = [
  ['Watch later', 'No titles yet', 0],
  ['Binge-watch', 'No titles yet', 0],
];

/** What a list named "Studio Ghibli" suggests (LIST-8). */
const GHIBLI = [
  ['Spirited Away', 'Movie · 2001'],
  ['My Neighbor Totoro', 'Movie · 1988'],
  ['Princess Mononoke', 'Movie · 1997'],
  ["Howl's Moving Castle", 'Movie · 2004'],
  ["Kiki's Delivery Service", 'Movie · 1989'],
  ['The Boy and the Heron', 'Movie · 2023'],
];

/** Trending movies, the suggestions for an empty Watch later (LIST-8). */
const TRENDING = [
  ['Dune: Part Two', 'Movie · 2024'],
  ['Past Lives', 'Movie · 2023'],
  ['Inside Out 2', 'Movie · 2024'],
  ['Perfect Days', 'Movie · 2023'],
  ['Aftersun', 'Movie · 2022'],
  ['Arrival', 'Movie · 2016'],
];

/**
 * Draws one list as a card: a collage of its first four posters, its name and how many titles it has
 * (LIST-3).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {Array} list - [name, count line, posters in the collage], from YOUR_LISTS or STARTER.
 * @returns {number} Its height.
 * @example
 * listCard(d, 288, 160, 232, YOUR_LISTS[0]);
 * // → 232
 */
function listCard(d, x, y, w, [name, count, posters]) {
  const pad = 10;
  const gap = 4;
  const pw = (w - pad * 2 - gap * 3) / 4;
  const ph = Math.round(pw * 1.5);
  // Room for a name on two lines, so the cards in a row match.
  const h = pad + ph + 86;
  d.group(() => {
    d.rect(x, y, w, h, { r: 10, rough: 1, fill: C.white, stroke: C.line });
    for (let i = 0; i < 4; i += 1) {
      const px = x + pad + i * (pw + gap);
      if (i < posters) {
        ui.poster(d, px, y + pad, pw, { title: false, heart: false });
      } else {
        d.rect(px, y + pad, pw, ph, { r: 4, fill: C.faint, stroke: C.faint });
      }
    }
    const ny = y + pad + ph + 12;
    const t = d.text(x + pad + 2, ny, name, { size: 16, wrap: w - 24 });
    d.text(x + pad + 2, ny + t.height + 4, count, {
      size: 13,
      color: C.muted,
    });
  });
  return h;
}

/**
 * Draws lists as cards in rows.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width to fill.
 * @param {Array[]} lists - The lists, as for `listCard`.
 * @param {number} cols - Cards per row.
 * @returns {number} The height it takes.
 * @example
 * listCards(d, 288, 160, 976, YOUR_LISTS, 4);
 * // → 480 (two rows)
 */
function listCards(d, x, y, w, lists, cols) {
  const gap = cols > 2 ? 16 : 12;
  const cw = (w - gap * (cols - 1)) / cols;
  let h = 0;
  lists.forEach((list, i) => {
    const cy = y + Math.floor(i / cols) * (h + gap);
    const ch = listCard(d, x + (i % cols) * (cw + gap), cy, cw, list);
    h = Math.max(h, ch);
  });
  const rows = Math.ceil(lists.length / cols);
  return rows * h + (rows - 1) * gap;
}

/**
 * Draws Your lists on desktop and web: the title, the privacy cue, New list and the cards. With no lists,
 * only the title and the cue, for the empty state under them.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {Array[]} lists - The lists to show; none draws the empty state.
 * @returns {{ a: object, y: number }} The content area, and the y under the cards.
 * @example
 * yourListsDW(s, YOUR_LISTS);
 * // → { a: { x: 256, … }, y: 600 }
 */
function yourListsDW(s, lists) {
  const { d } = s;
  const a = desktopApp(s, { active: 'Your lists' });
  const x = a.x + 32;
  const w = a.w - 64;
  let y = pageTitle(d, x, a.y + 24, 'Your lists', {
    cue: 'Only you can see your lists',
  });
  // With no lists, the empty state's own New list is the only one.
  if (lists.length) {
    ui.button(d, x + w - 110, a.y + 28, 'New list', {
      variant: 'primary',
      icon: 'plus',
      w: 110,
    });
    y += listCards(d, x, y, w, lists, 4) + 24;
  }
  return { a, y };
}

/**
 * Draws Your lists on the phone, a full screen opened from the top of Likes or from Profile.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {Array[]} lists - The lists to show.
 * @returns {{ a: object, y: number }} The area above the tab bar, and the y under the cards.
 * @example
 * yourListsM(s, YOUR_LISTS);
 * // → { a: { x: 16, … }, y: 760 }
 */
function yourListsM(s, lists) {
  const { d } = s;
  const a = phoneApp(s, { active: 'Likes' });
  const x = a.x + 16;
  const w = a.w - 32;
  let y =
    a.y +
    ui.phoneHeader(d, a.x, a.y, a.w, {
      back: 'Likes',
      title: 'Your lists',
      right: [{ text: 'New list' }],
    });
  ui.privateCue(d, x, y + 4, 'Only you can see your lists');
  y += 36;
  y += listCards(d, x, y, w, lists, 2);
  return { a, y };
}

/**
 * Draws a list's page on desktop and web: Back to Your lists, its name, count and privacy cue, ⋯ for
 * Rename and Delete, the filters and the grid (LIST-4).
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `name` ('Horror to watch alone'), `count` ('12 titles'), `menuOn` (the poster with
 *   its menu open), `moreOpen` (the ⋯ button pressed), `empty` (no filters and no grid).
 * @returns {{ a: object, x: number, y: number, w: number, more: { x: number, y: number }, g: object }}
 *   The content area, the grid's left edge, top and width, the ⋯ button's center, and the grid's size.
 * @example
 * listPageDW(s, { menuOn: 1 }).more;
 * // → { x: 1246, y: 128 }
 */
function listPageDW(s, o = {}) {
  const { d } = s;
  const a = desktopApp(s, { active: 'Your lists' });
  const x = a.x + 32;
  const w = a.w - 64;
  ui.button(d, x, a.y + 16, 'Your lists', { variant: 'ghost', icon: 'back' });
  let y = pageTitle(d, x, a.y + 64, o.name ?? 'Horror to watch alone', {
    cue: 'Only you can see this list',
    sub: o.count ?? '12 titles',
  });
  const more = { x: x + w - 18, y: a.y + 84 };
  ui.iconButton(d, more.x, more.y, 'more', {
    outline: true,
    fill: o.moreOpen ? C.mid : undefined,
  });
  let g = { h: 0, pw: 0 };
  if (!o.empty) {
    listFilters(d, more.x - 30, a.y + 66, {
      right: true,
      sort: 'Date added',
    });
    g = ui.grid(d, x, y, w, {
      n: 12,
      liked: [0, 3, 4],
      hover: -1,
      menuOn: o.menuOn,
      maxY: a.bottom - 8,
    });
    const next = y + g.h + 16;
    if (next < a.bottom - 24) cutRow(d, x, next, w, g.cols, a.bottom);
  }
  return { a, x, y, w, more, g };
}

/**
 * Draws a list's page on the phone: Back to Your lists, ⋯, the name, the count and the cue, the filters
 * and the grid.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `name`, `count`, `empty`, as for `listPageDW`.
 * @returns {{ a: object, y: number }} The area above the tab bar, and the y where the grid starts.
 * @example
 * listPageM(s).y;
 * // → 266
 */
function listPageM(s, o = {}) {
  const { d } = s;
  const a = phoneApp(s, { active: 'Likes' });
  const x = a.x + 16;
  const w = a.w - 32;
  let y =
    a.y +
    ui.phoneHeader(d, a.x, a.y, a.w, {
      back: 'Your lists',
      right: ['more'],
    });
  y += d.text(x, y + 4, o.name ?? 'Horror to watch alone', {
    size: 24,
    wrap: w,
  }).height;
  ui.privateCue(d, x, y + 12, 'Only you can see this list');
  d.text(x + w, y + 12, o.count ?? '12 titles', {
    size: 13,
    color: C.muted,
    align: 'right',
  });
  y += 44;
  if (!o.empty) {
    y = listFilters(d, x, y, { sort: 'Date added' }).y + 12;
    phoneGrid(d, a, y, { n: 9, liked: [0, 3, 4] });
  }
  return { a, y };
}

/**
 * Draws the empty list: the animation, one line, Browse titles, then suggestions with the heart and an
 * Add button each (LIST-8).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} o - `heading` (what the suggestions are), `items` ([title, 'Movie · 2001'] pairs), `cols`,
 *   `animH` (the animation's height), `bottom` (where the screen ends).
 * @returns {void}
 * @example
 * emptyList(d, 288, 200, 976, { heading: 'For "Studio Ghibli"', items: GHIBLI, cols: 6, animH: 140, bottom: 816 });
 */
function emptyList(d, x, y, w, o) {
  const cx = x + w / 2;
  ui.animation(d, cx - 110, y, 220, o.animH, 'A poster drops into the list');
  let ny = y + o.animH + 16;
  d.text(cx, ny, 'Nothing here yet.', { size: 16, align: 'center' });
  ny += 34;
  ui.button(d, cx, ny, 'Browse titles', { center: true });
  ny += 60;
  d.text(x, ny, 'Suggestions', { size: 20 });
  d.text(x, ny + 30, o.heading, { size: 13, color: C.muted });
  ny += 60;
  const gap = o.cols > 3 ? 16 : 12;
  const pw = (w - gap * (o.cols - 1)) / o.cols;
  o.items.slice(0, o.cols * 2).forEach(([title, year], i) => {
    const px = x + (i % o.cols) * (pw + gap);
    const py = ny + Math.floor(i / o.cols) * (pw * 1.5 + 108);
    // Only whole rows: a poster with its title and Add button must fit above the bottom.
    if (py + pw * 1.5 + 96 > o.bottom) return;
    const h = ui.poster(d, px, py, pw, {
      title,
      year,
      heart: 'empty',
      textSize: 13,
    });
    ui.button(d, px, py + h + 6, 'Add', { icon: 'plus', size: 'sm', w: pw });
  });
}

/**
 * Draws part 2 of #158 on the board likes.js started: Your lists, a list, and what can be done to it.
 *
 * @param {import('./frames').Board} B - The board, after the Likes frames.
 * @param {import('./lib').Doc} d - Its drawing.
 * @returns {void}
 * @example
 * drawLists(B, d);
 * // adds the 12 frames from Your lists to the empty list
 */
export default function drawLists(B, d) {
  // Your lists --------------------------------------------------------------------------------------------
  B.heading(
    'Your lists',
    'As many as you want, private, never used for matching. The New list dialog is in shell.excalidraw.'
  );
  B.frame('Your lists · D W · LIST-1 LIST-3 LIST-10', 'desktop', (s) => {
    yourListsDW(s, YOUR_LISTS);
    s.note(
      'Each list shows a collage of its first four posters, its name and how many titles it has; the newest change comes first (LIST-3).'
    );
    s.note(
      'The same "Only you can see your lists" cue as on Likes. Clicking a card opens the list.'
    );
    s.note(
      'New list opens the dialog (shell.excalidraw, Dialog; LIST-1). At 100 lists it is disabled: "You\'ve reached 100 lists."'
    );
    s.note(
      'Watch later and Binge-watch are ordinary lists: renamed, deleted and counted like the others (LIST-10). Marvel is full (1,000 titles), so the add menu disables it.'
    );
  });
  B.frame('Your lists · M · LIST-3', 'phone', (s) => {
    yourListsM(s, YOUR_LISTS);
    s.note(
      'A full screen, opened from the top of Likes or from Profile (navigation.md). Two cards a row.'
    );
    s.note('New list in the header opens the New list sheet (LIST-1).');
  });
  B.frame('Your lists · first day · M · LIST-10', 'phone', (s) => {
    yourListsM(s, STARTER);
    s.note(
      'Every account starts with Watch later and Binge-watch, empty, in that order (LIST-10). In M6, before accounts, the app makes them the first time it opens.'
    );
    s.note(
      "Empty lists show gray tiles instead of posters. A deleted starter list doesn't come back."
    );
  });
  B.frame('Your lists · no lists · D W · LIST-3', 'desktop', (s) => {
    const { a, y } = yourListsDW(s, []);
    const cx = a.x + a.w / 2;
    ui.animation(d, cx - 110, y + 60, 220, 140, 'Posters sort into stacks');
    d.text(
      cx,
      y + 224,
      'Make lists for any mood, like "Sunday films" or "Horror to watch alone". Only you see them.',
      { size: 16, align: 'center', wrap: 440 }
    );
    ui.button(d, cx, y + 290, 'New list', {
      center: true,
      variant: 'primary',
      icon: 'plus',
    });
    s.note(
      'Only after deleting the starter lists too. One line and one action, as every empty state (states.excalidraw).'
    );
  });

  // A list --------------------------------------------------------------------------------------------------
  B.heading(
    'A list',
    'Its titles, with the same filters as Likes. Deleting a list with titles asks first: shell.excalidraw, Confirmation.'
  );
  B.frame('A list · D W · LIST-4 LIST-5', 'desktop', (s) => {
    const { a, x, y, g } = listPageDW(s, { menuOn: 1 });
    s.flush();
    ui.menu(d, x + g.pw + 16 + 6, y + 40, 300, [
      { text: 'Remove from Horror to watch alone', icon: 'close' },
      { sep: true },
      { text: 'Add to Watch later', icon: 'plus' },
      { text: 'Add to list…', icon: 'list', sub: '›' },
    ]);
    ui.message(
      d,
      a.x + a.w / 2,
      s.bottom - 72,
      'Removed Hereditary from Horror to watch alone.',
      { action: 'Undo', maxW: 560 }
    );
    s.note(
      "The list's name, its count and the lock at the top; the same Type and Sort as Likes, sorted by Date added by default (LIST-4)."
    );
    s.note(
      "Each heart is the title's own Like, not the list: some are filled, some are not."
    );
    s.note(
      'On this page the poster menu starts with Remove from this list. No confirmation: a message offers Undo for 5 seconds. The title stays in your Likes and your other lists (LIST-5).'
    );
  });
  B.frame('A list · M · LIST-4', 'phone', (s) => {
    listPageM(s);
    s.note(
      'The name under the header, so a long one can wrap. ⋯ opens Rename and Delete as a sheet.'
    );
    s.note(
      'A long press on a poster opens its menu, with Remove from Horror to watch alone first (LIST-5).'
    );
  });
  B.frame('A list · menu · D W · LIST-6 LIST-7', 'desktop', (s) => {
    const { more } = listPageDW(s, { moreOpen: true });
    s.flush();
    ui.menu(d, more.x + 18 - 220, more.y + 24, 220, [
      'Rename',
      { sep: true },
      { text: 'Delete list', icon: 'trash' },
    ]);
    s.note('⋯ next to the title holds what acts on the whole list.');
    s.note(
      'Delete list is last, after a separator, with the trash icon. A list with titles asks first (shell.excalidraw, Confirmation); an empty one is deleted at once, with Undo (LIST-7).'
    );
  });
  B.frame('Rename · D W · LIST-6', 'desktop', (s) => {
    listPageDW(s);
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 10 });
    const dw = 440;
    const dh = 250;
    const dx = s.x + (s.w - dw) / 2;
    const dy = s.y + (s.h - dh) / 2;
    const box = ui.dialog(d, dx, dy, dw, dh, { title: 'Rename list' });
    ui.field(d, dx + 24, box.body, dw - 48, {
      label: 'Name',
      value: 'Horror to watch alone at night',
      counter: '30/50',
    });
    const by = dy + dh - 60;
    ui.button(d, dx + dw - 24 - 90, by, 'Save', { variant: 'primary', w: 90 });
    ui.button(d, dx + dw - 24 - 90 - 10 - 90, by, 'Cancel', { w: 90 });
    s.note(
      'The same dialog as New list, with the current name selected (LIST-6). Same rules: 1 to 50 characters, trimmed, not the name of another of your lists.'
    );
    s.note('Esc or Cancel keeps the old name.');
  });
  B.frame('Rename · M · LIST-6', 'phone', (s) => {
    listPageM(s);
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const kb = s.bottom - ui.KEYBOARD_H;
    const sh = 66 + 64 + 64;
    const c = ui.sheet(d, s.x, kb - sh, s.w, sh + ui.KEYBOARD_H, {
      title: 'Rename list',
    });
    ui.field(d, s.x + 16, c, s.w - 32, {
      value: 'Horror to watch alone at night',
      counter: '30/50',
      h: 48,
    });
    ui.button(d, s.x + 16, c + 64, 'Save', {
      variant: 'primary',
      w: s.w - 32,
      size: 'lg',
    });
    ui.keyboard(s, { kind: 'text' });
    s.note(
      'From ⋯ on the list, a sheet above the keyboard, as New list. Swiping it down keeps the old name (LIST-6).'
    );
  });
  B.frame('Deleted · M · LIST-7', 'phone', (s) => {
    yourListsM(s, YOUR_LISTS.slice(0, 4));
    s.flush();
    ui.message(d, s.x + s.w / 2, s.bottom - 83 - 76, 'Deleted "Road trip".', {
      action: 'Undo',
      maxW: 358,
    });
    const at = s.noteSpace(96);
    d.text(at.x, at.y, 'Syncing: when another device deleted it', {
      size: 13,
      color: C.note,
    });
    ui.message(
      d,
      at.x + s.noteW / 2,
      at.y + 24,
      'This list was deleted on another device.',
      { maxW: s.noteW }
    );
    s.note(
      'An empty list is deleted without asking, with Undo for 5 seconds; then Your lists shows (LIST-7). A list with titles asks first: shell.excalidraw, Confirmation.'
    );
    s.note(
      'If another device deletes a list while this one adds to it, the delete wins and this message shows here (Syncing).'
    );
  });

  // An empty list ---------------------------------------------------------------------------------------------
  B.heading(
    'An empty list',
    'A short animation, one line, and suggestions to fill it.'
  );
  B.frame('Empty list · D W · LIST-1 LIST-8', 'desktop', (s) => {
    const { a, x, y, w } = listPageDW(s, {
      name: 'Studio Ghibli',
      count: 'No titles yet',
      empty: true,
    });
    emptyList(d, x, y, w, {
      heading: 'For "Studio Ghibli"',
      items: GHIBLI,
      cols: 6,
      animH: 110,
      bottom: a.bottom,
    });
    s.note(
      'A new list (LIST-1) opens here. The animation shows a poster dropping into the list; a still picture with reduced motion (LIST-8).'
    );
    s.note(
      "Suggestions come from the list's name, with the same search as studios and franchises (SEARCH-5), then title search. Each has the heart and Add for this list. 20, then Show more."
    );
    s.note(
      'Privacy: the name is sent to TMDB as a search, like anything you type, and to nobody else. Offline or with TMDB down, only the animation and the line show.'
    );
  });
  B.frame('Empty list · Watch later · M · LIST-8 LIST-10', 'phone', (s) => {
    const { a, y } = listPageM(s, {
      name: 'Watch later',
      count: 'No titles yet',
      empty: true,
    });
    emptyList(d, a.x + 16, y, a.w - 32, {
      heading: 'Trending movies',
      items: TRENDING,
      cols: 3,
      animH: 90,
      bottom: a.bottom,
    });
    s.note(
      'Watch later and Binge-watch have names that find nothing useful, so they suggest trending titles: movies for Watch later, TV shows for Binge-watch (LIST-8).'
    );
    s.note('Add puts the title in this list; the heart likes it, separately.');
  });
}
