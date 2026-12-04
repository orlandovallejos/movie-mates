// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// likes-and-lists.excalidraw (#158): the heart, the Likes screen, and adding a title to your lists. The
// containers (the poster menu, the list sheet, the New list dialog, the delete confirmation) and the shared
// states (empty Likes, unlike with Undo, a failed save, offline, TMDB down) are already drawn once in
// shell.excalidraw and states.excalidraw, so these frames show the screens themselves.
import { C, Doc, measure } from './lib';
import * as ui from './ui';
import {
  Board,
  desktopApp,
  dropdown,
  homeHeader,
  pageTitle,
  phoneApp,
} from './frames';
import { SHOW, cutRow, phoneGrid, titleHeader } from './browse';

/**
 * Your lists in the add menu, with their checkboxes, the one you added to last first (LIST-2). A list
 * nobody has added to yet, like Binge-watch on the first day, goes by when it was made.
 */
const LISTS = [
  { text: 'Watch later', check: true },
  { text: 'Horror to watch alone', check: false },
  { text: 'Sunday films', check: true },
  { text: 'Marvel', check: false },
  { text: 'Binge-watch', check: false },
];

/** The Sort menu's choices (LIKE-6). */
const SORTS = ['Date liked', 'Title (A to Z)', 'TMDB rating', 'Release date'];

/**
 * Draws the Likes filters: the Type dropdown from Home (Movies, TV shows or both) and Sort (LIKE-6).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge, or the right edge with `right: true`.
 * @param {number} y - The top edge.
 * @param {object} [o] - `type` ('Movies and TV shows'), `sort` ('Date liked'), `open` ('type' or 'sort'),
 *   `right` (the row ends at x instead of starting there).
 * @returns {{ typeX: number, sortX: number, end: number, y: number }} Where each dropdown starts, where
 *   the row ends, and the y under them, where a menu opens.
 * @example
 * likesFilters(d, 1264, 72, { right: true });
 * // → { typeX: 919, sortX: 1112, end: 1264, y: 112 }
 */
function likesFilters(d, x, y, o = {}) {
  const size = 14;
  const type = o.type ?? 'Movies and TV shows';
  const sort = `Sort: ${o.sort ?? 'Date liked'}`;
  const typeW = measure(type, size).w + size * 3.4;
  const sortW = measure(sort, size).w + size * 3.4;
  const typeX = o.right ? x - sortW - 8 - typeW : x;
  const sortX = typeX + typeW + 8;
  dropdown(d, typeX, y, type, { open: o.open === 'type' });
  dropdown(d, sortX, y, sort, { open: o.open === 'sort' });
  return { typeX, sortX, end: sortX + sortW, y: y + 40 };
}

/**
 * Draws the row at the top of Likes on the phone that opens Your lists (navigation.md: the Likes tab).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @returns {number} Its height, 56.
 * @example
 * listsRow(d, 32, 190, 358);
 * // → 56
 */
function listsRow(d, x, y, w) {
  d.group(() => {
    d.rect(x, y, w, 56, { r: 10, rough: 1, fill: C.white, stroke: C.line });
    ui.icon(d, 'list', x + 24, y + 28, 20);
    d.textMid(x + 48, y + 28, 'Your lists', { size: 16 });
    d.textMid(x + w - 34, y + 28, '5 lists', {
      size: 13,
      color: C.muted,
      align: 'right',
    });
    ui.icon(d, 'forward', x + w - 18, y + 28, 14);
  });
  return 56;
}

/**
 * Draws the top of the Likes screen and its grid, on desktop and web or on the phone, and gives back
 * where the filters are, to open a menu under them.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `type`, `sort` and `open` as for `likesFilters`, `phone`, `empty` (draw no grid,
 *   for a filter that matches nothing).
 * @returns {{ a: object, filters: object, y: number }} The content area, the filters' positions, and the
 *   y under the filters, where the grid starts.
 * @example
 * likesScreen(s);
 * // → { a: { x: 256, … }, filters: { typeX: 919, sortX: 1112, y: 112 }, y: 168 }
 */
function likesScreen(s, o = {}) {
  const { d } = s;
  const badges = { 2: 'S', 7: 'J' };
  if (o.phone) {
    const a = phoneApp(s, { active: 'Likes' });
    const x = a.x + 16;
    const w = a.w - 32;
    let y =
      a.y +
      ui.phoneHeader(d, a.x, a.y, a.w, {
        title: 'Likes',
        large: true,
        right: ['bell'],
      });
    ui.privateCue(d, x, y, 'Only you can see your Likes');
    d.text(x + w, y, '48 Likes', { size: 13, color: C.muted, align: 'right' });
    y += 30;
    y += listsRow(d, x, y, w) + 16;
    const filters = likesFilters(d, x, y, o);
    y = filters.y + 12;
    if (!o.empty) phoneGrid(d, a, y, { n: 9, allLiked: true, badges });
    return { a, filters, y };
  }
  const a = desktopApp(s, { active: 'Likes' });
  const x = a.x + 32;
  const w = a.w - 64;
  let y = pageTitle(d, x, a.y + 24, 'Likes', {
    cue: 'Only you can see your Likes',
    sub: '48 Likes',
  });
  const filters = likesFilters(d, x + w, a.y + 28, { ...o, right: true });
  if (!o.empty) {
    const g = ui.grid(d, x, y, w, {
      n: 12,
      allLiked: true,
      badges,
      hover: -1,
      maxY: a.bottom - 8,
    });
    const next = y + g.h + 16;
    if (next < a.bottom - 24) cutRow(d, x, next, w, g.cols, a.bottom);
  }
  return { a, filters, y };
}

/**
 * Draws a poster in the heart sheet with a short label under it.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The poster's width.
 * @param {string} label - What the state is.
 * @param {object} o - The poster's options, as for `ui.poster`.
 * @returns {void}
 * @example
 * heartState(d, 40, 120, 130, 'Liked', { heart: 'filled' });
 */
function heartState(d, x, y, w, label, o) {
  const h = ui.poster(d, x, y, w, { title: false, ...o });
  d.text(x, y + h + 10, label, { size: 13, color: C.text, wrap: w + 20 });
}

/**
 * Draws the short burst around a heart that has just been filled, as the animation's still.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} cx - The heart's center, across.
 * @param {number} cy - The heart's center, down.
 * @param {number} r - Where the lines start, from the center.
 * @returns {void}
 * @example
 * burst(d, 150, 140, 20);
 * // adds 6 short lines around (150, 140)
 */
function burst(d, cx, cy, r) {
  for (let i = 0; i < 6; i += 1) {
    const t = (i / 6) * Math.PI * 2 - Math.PI / 2;
    d.line(
      [
        [cx + Math.cos(t) * r, cy + Math.sin(t) * r],
        [cx + Math.cos(t) * (r + 8), cy + Math.sin(t) * (r + 8)],
      ],
      { stroke: C.ink, sw: 2 }
    );
  }
}

/**
 * Draws the menu the add button's ▾ part opens: New list at the top, then every list with a checkbox.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {object} [o] - `lists` (LISTS by default), `focus` (the row with the keyboard focus), `newList`
 *   (the name being typed: the top row becomes a field with Create and Cancel).
 * @returns {number} Its height.
 * @example
 * addMenu(d, 560, 640, { focus: 4 });
 * // → 237
 */
function addMenu(d, x, y, o = {}) {
  const w = 320;
  const lists = o.lists ?? LISTS;
  if (!o.newList) {
    return ui.menu(
      d,
      x,
      y,
      w,
      [{ text: 'New list', icon: 'plus' }, { sep: true }, ...lists],
      { focus: o.focus }
    );
  }
  const top = 12 + 40 + 8 + 28 + 10;
  const h = top + 9 + lists.length * 36 + 8;
  d.group(() => {
    d.rect(x, y, w, h, { r: 8, rough: 1, fill: C.white, stroke: C.ink });
    ui.field(d, x + 12, y + 12, w - 24, {
      value: o.newList,
      counter: `${o.newList.length}/50`,
    });
    d.rect(x + 8, y + 8, w - 16, 48, {
      r: 10,
      stroke: C.dim,
      sw: 2,
      dash: true,
    });
    const by = y + 12 + 40 + 8;
    ui.button(d, x + w - 12 - 76, by, 'Create', {
      variant: 'primary',
      size: 'sm',
      w: 76,
    });
    ui.button(d, x + w - 12 - 76 - 8 - 76, by, 'Cancel', {
      variant: 'ghost',
      size: 'sm',
      w: 76,
    });
    d.line(
      [
        [x + 8, y + top + 4],
        [x + w - 8, y + top + 4],
      ],
      { stroke: C.line }
    );
    ui.menu(d, x, y + top + 5, w, lists, { bare: true });
  });
  return h;
}

/**
 * Draws the desktop title page drawn taller than the window, so the add menu fits under its button, and
 * gives back the add button's box.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {string} [lastList] - The list the add button names ('Watch later').
 * @returns {{ a: object, add: { x: number, y: number, w: number, h: number } }} The content area and the
 *   add button's box.
 * @example
 * titlePage(s).add;
 * // → { x: 595, y: 588, w: 177, h: 36 }
 */
function titlePage(s, lastList = 'Watch later') {
  const { d } = s;
  const a = desktopApp(s, { active: 'Home' });
  const x = a.x + 32;
  const w = a.w - 64;
  ui.button(d, x, a.y + 16, 'Back', { variant: 'ghost', icon: 'back' });
  const place = {};
  let y = a.y + 64;
  y += titleHeader(d, x, y, w, { liked: true, inList: lastList, place }) + 40;
  d.text(x, y, 'About', { size: 20 });
  ui.skeletonLines(d, x, y + 40, [w * 0.6, w * 0.62, w * 0.55, w * 0.3], {
    h: 10,
  });
  return { a, add: place.add };
}

/**
 * Builds likes-and-lists.excalidraw: the heart, the Likes screen, and adding to your lists (#158).
 *
 * @returns {import('./lib').Doc} The drawing.
 * @example
 * buildLikes().elements.filter((e) => e.type === 'frame').length;
 * // → 10
 */
export default function buildLikes() {
  const d = new Doc('likes-and-lists');
  const B = new Board(d);

  // The heart -------------------------------------------------------------------------------------------
  B.heading(
    'The heart',
    'Its states on a poster and on the title page. Unlike with Undo, a failed save and offline are in states.excalidraw.'
  );
  B.frame(
    'The heart · D W M · LIKE-1 LIKE-2 LIKE-3',
    { w: 1120, h: 640 },
    (s) => {
      let y = s.y + 24;
      const x0 = s.x + 32;
      d.text(x0, y, 'Desktop and web: with a pointer', { size: 20 });
      y += 44;
      const pw = 130;
      const step = 176;
      const dw = [
        ['Not liked, resting: no heart', { heart: 'empty', hoverable: true }],
        [
          'Hover or keyboard focus: the empty heart and ⋯',
          { heart: 'empty', hoverable: true, hovered: true },
        ],
        ['Just liked: fills at once, with a short pop', { heart: 'filled' }],
        ['Liked: always shown', { heart: 'filled', hoverable: true }],
        [
          'Save failed: empty again, and a message',
          { heart: 'empty', hoverable: true, hovered: true },
        ],
        ['Offline: dashed, disabled', { heart: 'disabled' }],
      ];
      dw.forEach(([label, o], i) =>
        heartState(d, x0 + i * step, y, pw, label, o)
      );
      burst(d, x0 + 2 * step + pw - 22, y + 22, 20);
      y += Math.round(pw * 1.5) + 70;
      d.text(
        x0,
        y,
        'Phone and touch screens: no hover, so the heart always shows',
        {
          size: 20,
        }
      );
      y += 44;
      const mw = 111;
      [
        ['Not liked', { heart: 'empty' }],
        ['Liked', { heart: 'filled' }],
        ['Offline', { heart: 'disabled' }],
      ].forEach(([label, o], i) =>
        heartState(d, x0 + i * 140, y, mw, label, o)
      );
      const bx = x0 + 3 * 140 + 60;
      d.text(bx, y, 'Title page and Home hero', { size: 16 });
      let by = y + 36;
      [
        ['Like', 'heart', 'Not liked', {}],
        ['Liked', 'heart-filled', 'Liked', {}],
        ['Like', 'heart', 'Offline: disabled', { disabled: true }],
      ].forEach(([label, icon, note, o]) => {
        const b = ui.button(d, bx, by, label, {
          variant: 'primary',
          icon,
          size: 'lg',
          ...o,
        });
        d.textMid(bx + b.w + 16, by + 24, note, {
          size: 13,
          color: C.text,
        });
        by += 64;
      });
      s.note(
        'One heart, in the same place on every poster (top right), and as the main button on the title page and the hero (LIKE-1).'
      );
      s.note(
        'It fills at once, before the save finishes, with a short pop; none with reduced motion. Screen readers hear "Like Dune: Part Two" and whether it is pressed (aria-pressed on desktop and web).'
      );
      s.note(
        'Taps while a save is running are queued, and the last one wins, so a quick like-unlike-like ends liked (LIKE-1).'
      );
      s.note(
        'Unlike has no confirmation: a message offers Undo for 5 seconds, and names the person when it was a match (LIKE-2). A save that fails empties the heart again with "Couldn\'t save your Like" and Try again (LIKE-3). Both are drawn in states.excalidraw, under Message.'
      );
      s.note(
        'Offline the heart is disabled, and tapping it repeats the banner (LIKE-3; states.excalidraw, Offline).'
      );
    }
  );

  // Likes screen ------------------------------------------------------------------------------------------
  B.heading(
    'Likes',
    'Everything you liked, private. Empty Likes and Likes while TMDB is down are in states.excalidraw.'
  );
  B.frame('Likes · D W · LIKE-5 LIKE-6', 'desktop', (s) => {
    likesScreen(s);
    s.note(
      'The count and the lock go under the title: "Only you can see your Likes", the same cue as on your lists (LIKE-5).'
    );
    s.note(
      'The same Type dropdown as Home (Movies and TV shows, at least one checked), and Sort. Both are remembered on this device (LIKE-6).'
    );
    s.note(
      "Every heart is filled; clicking one unlikes, with Undo. A match shows its badge with the connection's photo (from M7); nothing else about anyone's Likes shows here."
    );
    s.note(
      '20 titles, then Show more adds 30 (decisions 17 and 18). The ⋯ button and right-click open the poster menu (LIST-2).'
    );
  });
  B.frame('Likes · M · LIKE-5 LIKE-6', 'phone', (s) => {
    likesScreen(s, { phone: true });
    s.note(
      'Your lists opens from the top of Likes on the phone, since it has no tab of its own (navigation.md).'
    );
    s.note(
      'The count sits on the line with the lock. The filters go under Your lists, as they go under the heading on Home.'
    );
    s.note('A long press on a poster opens its menu as a sheet (LIST-2).');
  });
  B.frame('Likes · sort menu · D W · LIKE-6', 'desktop', (s) => {
    const { filters } = likesScreen(s, { open: 'sort' });
    s.flush();
    ui.menu(
      d,
      filters.end - 220,
      filters.y,
      220,
      SORTS.map((text, i) => (i === 0 ? { text, sub: '✓' } : text)),
      { focus: 2 }
    );
    s.note(
      'Sort: Date liked (newest first, the default), Title (A to Z), TMDB rating, Release date. One at a time, with a check, as in the Genre menu on Home (LIKE-6).'
    );
    s.note(
      'Your own lists use the same filters; their default sort is Date added (LIST-4).'
    );
  });
  B.frame('Likes · nothing matches · M · LIKE-6', 'phone', (s) => {
    const { a, y } = likesScreen(s, {
      phone: true,
      empty: true,
      type: 'TV shows',
    });
    const cx = a.x + a.w / 2;
    d.text(cx, y + 80, 'No TV shows in your Likes yet', {
      size: 17,
      align: 'center',
    });
    ui.button(d, cx, y + 124, 'Show all', { center: true });
    s.note(
      'Only TV shows is checked and none are liked yet. Show all checks Movies again (LIKE-6).'
    );
    s.note(
      "This differs from empty Likes (LIKE-7, states.excalidraw): the person has Likes, so it doesn't teach the heart again."
    );
  });

  // Adding to your lists ----------------------------------------------------------------------------------
  B.heading(
    'Adding to your lists',
    'The two-part button on the title page, and the poster menu. The New list dialog and the list sheet are in shell.excalidraw.'
  );
  const tall = { w: 1280, h: 960 };
  B.frame('Title page · add menu · D W · LIST-1 LIST-2', tall, (s) => {
    const { a, add } = titlePage(s, 'Sunday films');
    s.flush();
    addMenu(d, add.x, add.y + add.h + 4, { focus: 4 });
    ui.message(d, a.x + a.w / 2, s.bottom - 72, 'Added to Sunday films', {
      icon: 'check',
    });
    s.note(
      'Drawn taller than the window so the menu fits under its button; in a short window it opens above it.'
    );
    s.note(
      'The main part names the list you added to last, on every device. Sunday films was just ticked, so it now says "In Sunday films" with a check; clicking it removes the title, with Undo (LIST-2). The other frames show it before, on Watch later.'
    );
    s.note(
      '▾ opens every list with a checkbox. Ticking adds and unticking removes at once, with no Save; a message confirms each. The menu stays open, so several lists take several clicks.'
    );
    s.note(
      'New list sits at the top (LIST-1). Then your lists, the one you added to last first. The order is set when the menu opens, so rows stay put while you tick; Sunday films moves up next time.'
    );
    s.note("Adding to a list doesn't like the title.");
  });
  B.frame(
    'Title page · new list in the menu · D W · LIST-1 LIST-2',
    tall,
    (s) => {
      const { add } = titlePage(s);
      s.flush();
      addMenu(d, add.x, add.y + add.h + 4, { newList: 'Cozy autumn' });
      s.note(
        "New list turns into a field right in the menu, so the title doesn't lose its place (LIST-1)."
      );
      s.note(
        'Enter or Create makes the list, adds this title to it and ticks it. Esc or Cancel goes back to the lists.'
      );
      s.note(
        '1 to 50 characters, trimmed; the count shows. A name you already use (ignoring case) says "You already have a list called Sunday films." under the field.'
      );
      s.note(
        'At 100 lists, New list is disabled: "You\'ve reached 100 lists."'
      );
    }
  );
  B.frame('Title page · add failed · D W · LIST-2', tall, (s) => {
    const { a, add } = titlePage(s);
    s.flush();
    addMenu(d, add.x, add.y + add.h + 4, { focus: 3 });
    ui.message(d, a.x + a.w / 2, s.bottom - 72, "Couldn't add to the list.", {
      action: 'Try again',
      icon: 'alert',
    });
    s.note(
      'Horror to watch alone was ticked, the save failed, so it is unticked again (States table: saving fails).'
    );
    s.note(
      'Try again repeats the add. Offline, the button and the menu are disabled instead (LIKE-3), so this only happens when the connection drops mid-save or the server refuses.'
    );
  });
  B.frame('Title page · new list · M · LIST-1 LIST-2', 'phone', (s) => {
    const a = phoneApp(s, { active: 'Home' });
    const y =
      a.y +
      ui.phoneHeader(d, a.x, a.y, a.w, {
        back: 'Home',
        right: ['more'],
      });
    titleHeader(d, a.x, y, a.w, { t: SHOW, liked: true });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const kb = s.bottom - ui.KEYBOARD_H;
    const sh = 66 + 64 + 64;
    const c = ui.sheet(d, s.x, kb - sh, s.w, sh + ui.KEYBOARD_H, {
      title: 'New list',
    });
    ui.field(d, s.x + 16, c, s.w - 32, {
      value: 'Cozy autumn',
      counter: '11/50',
      h: 48,
    });
    ui.button(d, s.x + 16, c + 64, 'Create and add', {
      variant: 'primary',
      w: s.w - 32,
      size: 'lg',
    });
    ui.keyboard(s, { kind: 'text' });
    s.note(
      "The ▾ part opens the list sheet (shell.excalidraw, Bottom sheet). New list at its top swaps the sheet's content for this field, never a sheet on a sheet (LIST-1)."
    );
    s.note(
      '"Create and add" makes the list and puts Severance in it; the sheet goes back to the lists with it ticked. Swiping the sheet down cancels. The sheet rides above the keyboard.'
    );
  });
  B.frame('Poster menu · M · LIST-2', 'phone', (s) => {
    const a = phoneApp(s, { active: 'Home' });
    const top = homeHeader(d, a);
    phoneGrid(d, a, top.y, { n: 9 });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const sh = 66 + 3 * 52 + 8 + 34;
    const c = ui.sheet(d, s.x, s.bottom - sh, s.w, sh, { title: 'The Bear' });
    ui.menu(
      d,
      s.x + 8,
      c - 8,
      s.w - 16,
      [
        { text: 'Remove from Watch later', icon: 'close' },
        { text: 'Add to Horror to watch alone', icon: 'plus' },
        { text: 'Add to list…', icon: 'list', sub: '›' },
      ],
      { bare: true, rowH: 52, size: 16 }
    );
    ui.homeIndicator(d, s.x, s.bottom, s.w);
    s.note(
      'A long press on a poster opens its menu as a sheet, with the title on top so you know which one you pressed (LIST-2).'
    );
    s.note(
      "The Bear is already in Watch later, so the first row removes it, with Undo. Then your last used list by name, when it isn't Watch later. Add to list… opens the list sheet."
    );
    s.note(
      "The heart isn't repeated here: it is on the poster. Desktop and web open the same menu from ⋯ (shell.excalidraw, Menu and message)."
    );
  });
  return d;
}
