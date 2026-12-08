// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// matching.excalidraw (#159), part 2: Matches, one shared list (filters, Watched, its states), "pick one for
// us" and the match celebration. connections.js calls drawMatches after its own frames. The title page's
// match chip (TITLE-7) is in browse.excalidraw; error, offline and TMDB down follow states.excalidraw. Every
// frame has a "Privacy:" note, checked against P1 to P6 in matching.md.
import { C, measure, wrap } from './lib';
import * as ui from './ui';
import { desktopApp, dropdown, pageTitle, phoneApp, showMore } from './frames';
import { cutRow, phoneGrid, titleHeader } from './browse';

/** What the grid shows under each title: a movie's runtime, a show's seasons (MATCH-3). */
const FACTS = {
  'Dune: Part Two': ['Movie', '2 h 46'],
  'The Bear': ['TV', '3 seasons'],
  'Past Lives': ['Movie', '1 h 46'],
  Severance: ['TV', '2 seasons'],
  Wolverine: ['Movie', '1 h 47'],
  Shōgun: ['TV', '1 season'],
  Arrival: ['Movie', '1 h 56'],
  Fleabag: ['TV', '2 seasons'],
  'Lady Bird': ['Movie', '1 h 34'],
  Andor: ['TV', '2 seasons'],
  'Perfect Days': ['Movie', '2 h 4'],
  'Slow Horses': ['TV', '4 seasons'],
};

/** Alex's shared lists (MATCH-2): initial, name, matches, new ones. Robin is muted. */
const LISTS = [
  { init: 'S', name: 'Sam', matches: 12, fresh: 3 },
  { init: 'J', name: 'Jo', matches: 5, fresh: 1 },
  { init: 'R', name: 'Robin', matches: 3, fresh: 0, muted: true },
];

/** The three newest matches are marked New until each person has seen them (MATCH-1). */
const NEW = { 0: 'New', 1: 'New', 2: 'New' };

/**
 * Gives the line under a title on a shared list: year, type and runtime, or year and seasons on the phone.
 *
 * @param {boolean} phone - The short version, for the phone's three columns.
 * @returns {(sample: string[]) => string} The function `ui.grid` calls for each title.
 * @example
 * facts(false)(['Dune: Part Two', '2024']);
 * // → '2024 · Movie · 2 h 46'
 * facts(true)(['The Bear', '2022']);
 * // → '2022 · 3 seasons'
 */
function facts(phone) {
  return ([title, year]) => {
    const [type, length] = FACTS[title] ?? ['Movie', '1 h 50'];
    return phone ? `${year} · ${length}` : `${year} · ${type} · ${length}`;
  };
}

/**
 * Draws two overlapping photos, yours and theirs: the sign of something shared (principle 2).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} cy - The center, down.
 * @param {number} size - Each photo's diameter.
 * @param {string[]} [inits] - The initials, yours first (['A', 'S']).
 * @returns {number} The width they take.
 * @example
 * pair(d, 288, 120, 48);
 * // → 84
 */
function pair(d, x, cy, size, inits = ['A', 'S']) {
  const step = size * 0.75;
  inits.forEach((init, i) => {
    d.circle(x + size / 2 + i * step, cy, size + 4, {
      fill: C.white,
      stroke: C.white,
    });
    ui.avatar(d, x + size / 2 + i * step, cy, size, init);
  });
  return size + step * (inits.length - 1);
}

/**
 * Draws the line that says who sees a shared list, with the people icon instead of the lock.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @returns {number} Its height, 20.
 * @example
 * sharedCue(d, 288, 160);
 * // → 20
 */
function sharedCue(d, x, y) {
  ui.icon(d, 'people', x + 8, y + 9, 15, { color: C.text });
  d.text(x + 22, y, 'Only you and Sam see this list', {
    size: 13,
    color: C.text,
  });
  return 20;
}

/**
 * Draws the top of a shared list: both photos, "You and Sam", the count and who sees it (MATCH-3).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {object} [o] - `sub` ('12 matches · 3 new'), `phone` (smaller).
 * @returns {number} The y under it.
 * @example
 * sharedHeader(d, 288, 108);
 * // → 212
 */
function sharedHeader(d, x, y, o = {}) {
  const size = o.phone ? 40 : 48;
  const pw = pair(d, x, y + size / 2 + 4, size);
  const tx = x + pw + 16;
  d.text(tx, y, 'You and Sam', { size: o.phone ? 24 : 28 });
  d.text(tx, y + (o.phone ? 32 : 38), o.sub ?? '12 matches · 3 new', {
    size: 14,
    color: C.muted,
  });
  const cy = y + size + 20;
  return cy + sharedCue(d, x, cy) + 16;
}

/**
 * Draws the shared list's filters on desktop and web: Type, Genre and Runtime dropdowns (MATCH-4), and on
 * the right the count and Clear filters when any is on.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The row's width.
 * @param {object} [o] - `type`, `genre`, `runtime` (the current choices), `count` ('4 of 12'), `open`
 *   ('genre').
 * @returns {{ genreX: number, y: number }} Where the Genre dropdown starts, and the y under the row.
 * @example
 * matchFilters(d, 288, 220, 976).y;
 * // → 256
 */
function matchFilters(d, x, y, w, o = {}) {
  let fx = x;
  fx += dropdown(d, fx, y, o.type ?? 'All types') + 8;
  const genreX = fx;
  fx +=
    dropdown(d, fx, y, o.genre ?? 'All genres', { open: o.open === 'genre' }) +
    8;
  dropdown(d, fx, y, o.runtime ?? 'Any runtime');
  if (o.count) {
    const cw = measure('Clear filters', 14).w + 20;
    ui.button(d, x + w - cw, y, 'Clear filters', { variant: 'ghost', w: cw });
    d.textMid(x + w - cw - 12, y + 18, o.count, {
      size: 14,
      color: C.muted,
      align: 'right',
    });
  }
  return { genreX, y: y + 36 };
}

/**
 * Draws a shared list on desktop and web: Back, the header with Pick one for us, the filters and the grid.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `n` (titles in the grid, 12; 0 draws none), `picks` (exactly these titles, as for `ui.grid`; the grid then ends), `sub`, `filters` (as for
 *   `matchFilters`), `noPick` (no Pick one for us), `pickDisabled`.
 * @returns {{ a: object, x: number, w: number, y: number, filters: object }} The content area, the
 *   column, the y under the filters, and where the filters are.
 * @example
 * sharedListDW(s).y;
 * // → 268 in a desktop frame at (16, 16)
 */
function sharedListDW(s, o = {}) {
  const { d } = s;
  const a = desktopApp(s, { active: 'Matches' });
  const x = a.x + 32;
  const w = a.w - 64;
  ui.button(d, x, a.y + 16, 'Matches', { variant: 'ghost', icon: 'back' });
  let y = sharedHeader(d, x, a.y + 64, { sub: o.sub });
  if (!o.noPick) {
    const bw = measure('Pick one for us', 16).w + 40;
    ui.button(d, x + w - bw, a.y + 70, 'Pick one for us', {
      variant: 'primary',
      size: 'lg',
      w: bw,
      disabled: o.pickDisabled,
    });
  }
  let filters;
  if (o.filters !== false) {
    filters = matchFilters(d, x, y, w, o.filters);
    y = filters.y + 20;
  }
  if (o.n !== 0) {
    const g = ui.grid(d, x, y, w, {
      n: o.picks?.length ?? o.n ?? 12,
      picks: o.picks,
      allLiked: true,
      tags: o.tags ?? NEW,
      sub: facts(false),
      hover: -1,
      maxY: a.bottom - 8,
    });
    const next = y + g.h + 16;
    if (!o.picks && next < a.bottom - 24) {
      cutRow(d, x, next, w, g.cols, a.bottom);
    }
  }
  return { a, x, w, y, filters };
}

/**
 * Draws a shared list on the phone: Back, the header, Filters and Pick one for us, and the grid.
 *
 * @param {object} s - The phone screen, from `Board.frame`.
 * @param {object} [o] - `grid` (false draws none), `skeleton`, `filters` (how many are on), `sub`,
 *   `pickDisabled`.
 * @returns {{ a: object, x: number, w: number, y: number }} The content area, the column and the y under
 *   the buttons.
 * @example
 * sharedListM(s).y;
 * // → 278 in a phone frame
 */
function sharedListM(s, o = {}) {
  const { d } = s;
  const a = phoneApp(s, { active: 'Matches' });
  const x = a.x + 16;
  const w = a.w - 32;
  let y =
    a.y +
    ui.phoneHeader(d, a.x, a.y, a.w, { back: 'Matches', right: ['more'] });
  y = sharedHeader(d, x, y + 4, { phone: true, sub: o.sub });
  const fw = 120;
  ui.button(d, x, y, o.filters ? `Filters (${o.filters})` : 'Filters', {
    icon: 'sort',
    size: 'lg',
    w: fw,
  });
  ui.button(d, x + fw + 12, y, 'Pick one for us', {
    variant: 'primary',
    size: 'lg',
    w: w - fw - 12,
    disabled: o.pickDisabled,
  });
  y += 48 + 16;
  if (o.grid !== false)
    phoneGrid(d, a, y, {
      n: 9,
      allLiked: true,
      tags: o.skeleton ? undefined : NEW,
      sub: facts(true),
      skeleton: o.skeleton,
    });
  return { a, x, w, y };
}

/**
 * Draws one row of the Matches screen: both photos, "You and Sam", the counts, and on desktop and web the
 * four newest matches (MATCH-2).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} l - The list, from LISTS.
 * @param {object} [o] - `phone` (no posters), `offset` (which posters).
 * @returns {number} Its height.
 * @example
 * matchesRow(d, 288, 140, 976, LISTS[0]);
 * // → 112
 */
function matchesRow(d, x, y, w, l, o = {}) {
  const h = o.phone ? 76 : 112;
  d.rect(x, y, w, h, { r: 10, rough: 1, fill: C.white, stroke: C.line });
  const size = o.phone ? 40 : 48;
  const pw = pair(d, x + 16, y + h / 2, size, ['A', l.init]);
  const tx = x + 16 + pw + 14;
  d.text(tx, y + h / 2 - 22, `You and ${l.name}`, { size: o.phone ? 16 : 18 });
  if (l.muted)
    ui.icon(
      d,
      'bell-off',
      tx + measure(`You and ${l.name}`, o.phone ? 16 : 18).w + 14,
      y + h / 2 - 11,
      14,
      { color: C.muted }
    );
  const count = d.text(tx, y + h / 2 + 4, `${l.matches} matches`, {
    size: 13,
    color: C.muted,
  });
  if (l.fresh) {
    const nx = count.x + count.width + 10;
    const label = `${l.fresh} new`;
    d.rect(nx, y + h / 2 + 2, measure(label, 12).w + 14, 20, {
      r: 10,
      fill: C.ink,
      stroke: C.ink,
    });
    d.text(nx + 7, y + h / 2 + 4, label, { size: 12, color: C.white });
  }
  ui.icon(d, 'forward', x + w - 24, y + h / 2, 16);
  if (!o.phone) {
    for (let i = 0; i < 4; i += 1) {
      ui.poster(d, x + w - 56 - (4 - i) * 64, y + 12, 56, {
        title: false,
        tag: i === 0 && l.fresh ? 'New' : undefined,
      });
    }
  }
  return h;
}

/**
 * Draws the celebration on a card over a dimmed screen: the animation's box around the poster, who it's
 * a match with, and the two buttons (MATCH-1).
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `people` (initials of everyone it matched with, ['S']), `names` ('Sam'),
 *   `phone`.
 * @returns {{ y: number, h: number }} Where the card starts, and its height.
 * @example
 * celebration(s, { people: ['S', 'J', 'R'], names: 'Sam, Jo and Robin', phone: true });
 * // → { y: 139, h: 598 } for a phone screen at (16, 16): the line takes two lines
 */
function celebration(s, o = {}) {
  const { d } = s;
  s.flush();
  ui.scrim(d, s.x, s.y, s.w, s.h, { r: o.phone ? 48 : 10 });
  const people = o.people ?? ['S'];
  const cx = s.x + s.w / 2;
  const cw = o.phone ? s.w - 32 : 560;
  const bw = cw - 48;
  const bh = o.phone ? 250 : 280;
  const size = o.phone ? 24 : 30;
  const line = `It's a match with ${o.names ?? 'Sam'}!`;
  const th = measure(wrap(line, size, bw), size).h;
  const buttons = o.phone ? 48 + 12 + 48 : 48;
  const h = 24 + bh + 20 + 44 + 16 + th + 8 + 20 + 24 + buttons + 24;
  const top = s.y + Math.round((s.h - h) / 2);
  d.rect(cx - cw / 2, top, cw, h, { r: 16, fill: C.white, stroke: C.line });
  let y = top + 24;
  ui.animation(d, cx - bw / 2, y, bw, bh, '');
  d.text(cx, y + 10, 'Animation: hearts burst around the poster', {
    size: 12,
    color: C.muted,
    align: 'center',
  });
  const pw = o.phone ? 130 : 150;
  ui.poster(d, cx - pw / 2, y + 36, pw, { title: false, heart: 'filled' });
  y += bh + 20;
  const n = people.length;
  const step = 44 * 0.75;
  const rw = 44 + step * n;
  pair(d, cx - rw / 2, y + 22, 44, ['A', ...people]);
  y += 44 + 16;
  d.text(cx, y, line, { size, align: 'center', wrap: bw });
  y += th + 8;
  d.text(cx, y, 'Dune: Part Two', { size: 15, color: C.text, align: 'center' });
  y += 20 + 24;
  if (o.phone) {
    ui.button(d, cx - bw / 2, y, 'See your matches', {
      variant: 'primary',
      size: 'lg',
      w: bw,
    });
    ui.button(d, cx - bw / 2, y + 60, 'Keep browsing', { size: 'lg', w: bw });
  } else {
    const w = (bw - 12) / 2;
    ui.button(d, cx - w - 6, y, 'See your matches', {
      variant: 'primary',
      size: 'lg',
      w,
    });
    ui.button(d, cx + 6, y, 'Keep browsing', { size: 'lg', w });
  }
  return { y: top, h };
}

/**
 * Draws a "pick one for us" result in a column: the poster large, its facts, where to watch and the
 * actions (MATCH-5).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The text column's width.
 * @param {object} [o] - `only` (one title fits: no Pick another, and the line that says so), `phone`.
 * @returns {number} The y under it.
 * @example
 * pickDetails(d, 700, 260, 320);
 * // → 444
 */
function pickDetails(d, x, y, w, o = {}) {
  let ny = y;
  if (o.only) {
    d.text(x, ny, "There's only one, and it's this one.", {
      size: 14,
      color: C.text,
    });
    ny += 28;
  }
  d.text(x, ny, 'Past Lives', { size: 26 });
  ny += 38;
  d.text(x, ny, 'Movie · 2023 · 1 h 46 · Drama', { size: 14, color: C.muted });
  ny += 30;
  d.text(x, ny, 'Stream on Max · Rent on Apple TV', { size: 14 });
  ny += 36;
  const half = (w - 8) / 2;
  const size = o.phone ? 'lg' : 'md';
  const bh = o.phone ? 48 : 36;
  ui.button(d, x, ny, 'Open', { variant: 'primary', size, w: half });
  ui.button(d, x + half + 8, ny, 'Trailer', { icon: 'play', size, w: half });
  ny += bh + 8;
  if (!o.only) {
    ui.button(d, x, ny, 'Pick another', { icon: 'refresh', size, w: half });
    ui.button(d, x + half + 8, ny, 'Mark as watched', {
      icon: 'check',
      size,
      w: half,
    });
  } else {
    ui.button(d, x, ny, 'Mark as watched', { icon: 'check', size, w });
  }
  return ny + bh;
}

/**
 * Adds part 2 of matching.excalidraw to the board: Matches, the shared list, pick one for us and the
 * celebration (#159).
 *
 * @param {import('./frames').Board} B - The board, after the connection frames.
 * @param {import('./lib').Doc} d - The drawing.
 * @returns {void}
 * @example
 * drawMatches(B, d);
 * // adds 15 frames
 */
export default function drawMatches(B, d) {
  // Matches ----------------------------------------------------------------------------------------------
  B.heading(
    'Matches',
    'One row per shared list. With no connections it shows the empty state of Connections (CONN-1).'
  );
  B.frame('Matches · D W · MATCH-2', 'desktop', (s) => {
    const a = desktopApp(s, { active: 'Matches' });
    const x = a.x + 32;
    const w = a.w - 64;
    let y = pageTitle(d, x, a.y + 24, 'Matches', { sub: '3 shared lists' });
    LISTS.forEach((l) => {
      y += matchesRow(d, x, y, w, l) + 12;
    });
    s.note(
      'One row per connection: both photos, "You and Sam", the number of matches and how many are new. The four newest posters show what\'s there (MATCH-2).'
    );
    s.note(
      'The sidebar counts new matches across every list. A muted list (Robin) still shows its count, but adds nothing to the badges (CONN-2).'
    );
    s.note(
      'With exactly one connection, Matches opens that shared list directly. With none, it shows the empty state of Connections · no connections.'
    );
    s.note(
      "Privacy: only matches show. Nothing counts or hints at anyone's other Likes (P1), and the order is by newest match, not by anyone's activity (P2)."
    );
  });
  B.frame('Matches · M · MATCH-2', 'phone', (s) => {
    const a = phoneApp(s, { active: 'Matches' });
    const x = a.x + 16;
    const w = a.w - 32;
    let y =
      a.y +
      ui.phoneHeader(d, a.x, a.y, a.w, {
        title: 'Matches',
        large: true,
        right: ['bell', 'people'],
      });
    LISTS.forEach((l) => {
      y += matchesRow(d, x, y, w, l, { phone: true }) + 12;
    });
    s.note(
      'The Matches tab. Connections opens from the people button in the header, which carries the dot while an invite waits (navigation.md, INVITE-6).'
    );
    s.note(
      'No posters on the phone: a row is name and counts, to fit more lists.'
    );
    s.note('Privacy: as on desktop and web (P1, P2).');
  });

  // A shared list ----------------------------------------------------------------------------------------
  B.heading(
    'A shared list',
    'The titles you and Sam both like, newest match first. Error, offline and TMDB down follow states.excalidraw.'
  );
  B.frame(
    'Shared match list · D W · MATCH-3 MATCH-4 MATCH-5',
    'desktop',
    (s) => {
      sharedListDW(s);
      s.note(
        'Both photos, "You and Sam" and "Only you and Sam see this list" with the people icon, so it never looks like a private list (principle 2). Your Likes and lists have the lock.'
      );
      s.note(
        'Newest match first. Each title shows its year, type and runtime or seasons. New stays on a match until each person has opened the list since (MATCH-1).'
      );
      s.note(
        'Pick one for us is the main action (MATCH-5). The filters sit above the grid (MATCH-4). 20 titles, then Show more adds 30; Watched together is at the bottom (MATCH-7).'
      );
      s.note(
        'Every heart is filled, since every match is one of your Likes. Unliking one removes it from this list, with Undo (the lifecycle table).'
      );
      s.note(
        "Privacy: no dates of anyone's Like (P2), no count of Sam's other Likes (P1). A change by either person shows for the other within a few seconds."
      );
    }
  );
  B.frame('Shared match list · M · MATCH-3 MATCH-4 MATCH-5', 'phone', (s) => {
    sharedListM(s);
    s.note(
      'A full screen over the Matches tab. Filters opens a sheet; Pick one for us is the main button (MATCH-4, MATCH-5).'
    );
    s.note(
      '⋯ in the header: End connection and Mute, the same menu as on Connections (CONN-2, CONN-3).'
    );
    s.note('Privacy: as on desktop and web (P1, P2).');
  });
  B.frame('Shared match list · loading · M · MATCH-3', 'phone', (s) => {
    sharedListM(s, { skeleton: true, sub: '12 matches' });
    s.note(
      'The header with both photos shows at once, from what the Matches screen already knows; the grid is skeletons (States table).'
    );
    s.note('Privacy: as on the main frame.');
  });
  B.frame('Shared match list · filtered · D W · MATCH-4', 'desktop', (s) => {
    const { filters } = sharedListDW(s, {
      picks: [2, 6, 8, 10],
      tags: { 0: 'New' },
      filters: {
        type: 'Movies',
        genre: 'Comedy, Drama',
        count: '4 of 12',
        open: 'genre',
      },
    });
    s.flush();
    ui.menu(
      d,
      filters.genreX,
      filters.y + 4,
      240,
      [
        { text: 'Action', check: false },
        { text: 'Comedy', check: true },
        { text: 'Drama', check: true },
        { text: 'Horror', check: false },
        { text: 'Sci-Fi and Fantasy', check: false },
      ],
      { focus: 2 }
    );
    s.note(
      'Type (All, Movies, TV shows), Genre (one or more: matches any of them) and Runtime for movies (Any, Under 90 min, 90 to 120 min, Over 2 hours). They combine: here, the four movies that are a comedy or a drama (MATCH-4).'
    );
    s.note(
      'The count says "4 of 12", and Clear filters appears when any is on. Filters apply to every title, not only the ones shown.'
    );
    s.note(
      'Filters are remembered on this device, per list. Sam sets their own; nothing here reaches Sam.'
    );
    s.note('Privacy: filters are never sent to the other person (MATCH-4).');
  });
  B.frame('Match filters · M · MATCH-4', 'phone', (s) => {
    sharedListM(s, { filters: 2 });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const x = s.x + 16;
    const w = s.w - 32;
    const sh = 548;
    let y = ui.sheet(d, s.x, s.bottom - sh, s.w, sh, { title: 'Filters' });
    const group = (label, chips, on) => {
      d.text(x, y, label, { size: 15 });
      y += 28;
      let cx = x;
      chips.forEach((c, i) => {
        if (cx + measure(c, 15).w + 40 > x + w) {
          cx = x;
          y += 52;
        }
        cx +=
          ui.chip(d, cx, y, c, { on: on.includes(i), h: 44, size: 15 }).w + 8;
      });
      y += 44 + 20;
    };
    group('Type', ['All', 'Movies', 'TV shows'], [1]);
    group(
      'Genre',
      ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi and Fantasy'],
      [1, 2]
    );
    group(
      'Runtime',
      ['Any', 'Under 90 min', '90 to 120 min', 'Over 2 hours'],
      [0]
    );
    const bw = (w - 12) / 2;
    ui.button(d, x, s.bottom - 34 - 60, 'Clear filters', { size: 'lg', w: bw });
    ui.button(d, x + bw + 12, s.bottom - 34 - 60, 'Show 4 titles', {
      variant: 'primary',
      size: 'lg',
      w: bw,
    });
    ui.homeIndicator(d, s.x, s.bottom, s.w);
    s.note(
      'On the phone the filters are one sheet of chips: one type, any number of genres, one runtime. A picked chip has a check (A11Y-9).'
    );
    s.note(
      'The main button counts what fits ("Show 4 titles") as you tap, so you see the result before closing.'
    );
    s.note('Privacy: as on desktop and web, the filters stay on this device.');
  });
  B.frame(
    'Shared match list · nothing fits · M · MATCH-4 MATCH-5',
    'phone',
    (s) => {
      const { a, y } = sharedListM(s, {
        grid: false,
        filters: 3,
        pickDisabled: true,
      });
      const cx = a.x + a.w / 2;
      d.text(
        cx,
        y + 6,
        "No titles fit your filters, so there's nothing to pick.",
        {
          size: 13,
          color: C.muted,
          align: 'center',
          wrap: 340,
        }
      );
      d.text(cx, y + 90, 'Nothing matches these filters.', {
        size: 17,
        align: 'center',
      });
      ui.button(d, cx, y + 130, 'Clear filters', { center: true, size: 'lg' });
      s.note('"Nothing matches these filters." with Clear filters (MATCH-4).');
      s.note(
        'Pick one for us is disabled and the line under it says why (MATCH-5). It never picks from Watched.'
      );
      s.note('Privacy: nothing to check; the list is still the two of you.');
    }
  );
  B.frame(
    'Shared match list · no matches yet · D W · MATCH-8',
    'desktop',
    (s) => {
      const { a } = sharedListDW(s, {
        n: 0,
        filters: false,
        noPick: true,
        sub: '0 matches',
      });
      const cx = a.x + a.w / 2;
      const y = a.y + 300;
      ui.animation(
        d,
        cx - 130,
        y,
        260,
        160,
        'Animation: two hearts drift toward each other'
      );
      d.text(
        cx,
        y + 190,
        'No matches yet. Keep liking titles: when you both like the same one, it shows up here.',
        { size: 17, align: 'center', wrap: 460 }
      );
      ui.button(d, cx, y + 260, 'Browse titles', {
        variant: 'primary',
        center: true,
      });
      s.note(
        "Just connected, nothing in common yet. The empty state says what happens next, so it doesn't look broken (MATCH-8). Filters and Pick one for us are hidden until there is something to filter."
      );
      s.note('With reduced motion, the hearts are a still picture (A11Y-8).');
      s.note(
        'Privacy: it never says how many titles either of you has liked, or that Sam has liked anything (P1).'
      );
    }
  );
  B.frame(
    'Shared match list · Watched · D W · MATCH-6 MATCH-7',
    { w: 1280, h: 960 },
    (s) => {
      const a = desktopApp(s, { active: 'Matches' });
      const x = a.x + 32;
      const w = a.w - 64;
      let y = a.y + 24;
      const g = ui.grid(d, x, y, w, {
        n: 6,
        offset: 6,
        allLiked: true,
        sub: facts(false),
        menuOn: 2,
      });
      y += g.h + 24;
      showMore(d, x + w / 2, y);
      y += 64;
      d.text(x, y, 'Watched together (3)', { size: 20 });
      ui.icon(
        d,
        'down',
        x + measure('Watched together (3)', 20).w + 18,
        y + 13,
        14
      );
      y += 44;
      const dates = ['Watched Nov 14', 'Watched Nov 2', 'Watched Oct 20'];
      [0, 1].forEach((i) =>
        ui.poster(d, x + i * (g.pw + 16), y, g.pw, {
          title: ['Spirited Away', 'Succession'][i],
          year: dates[i],
          heart: 'filled',
        })
      );
      ui.poster(d, x + 2 * (g.pw + 16), y, g.pw, {
        title: 'Not available anymore',
        plain: true,
        year: dates[2],
        heart: false,
      });
      s.flush();
      const mx = x + 2 * (g.pw + 16);
      ui.menu(
        d,
        mx,
        a.y + 24 + 56,
        240,
        [
          { text: 'Open', icon: 'forward' },
          { text: 'Mark as watched', icon: 'check' },
          { sep: true },
          { text: 'Add to Watch later', icon: 'plus' },
          { text: 'Add to list…', icon: 'list', sub: '›' },
        ],
        { focus: 1 }
      );
      s.note(
        "Scrolled to the bottom. A poster's ⋯ or right-click adds Mark as watched to the usual poster menu. The title page's match chip and the pick have it too (MATCH-6)."
      );
      s.note(
        'Either person marks it, it moves to Watched for both with the date, and Undo lasts 5 seconds. Later, Move back to matches is in the same menu inside Watched.'
      );
      s.note(
        'Watched together starts collapsed with its count, and opens to show the most recent first (MATCH-7). Filters and Pick one for us ignore it.'
      );
      s.note(
        'A title TMDB removed stays as a plain tile, "Not available anymore", and either person can remove it (the lifecycle table). Marking watched changes nobody\'s Likes (decision 7).'
      );
      s.note(
        'Privacy: the date is when you watched it together, never when anyone liked it (P2).'
      );
    }
  );
  B.frame(
    'Shared match list · list ended · D W · MATCH-3 CONN-3',
    'desktop',
    (s) => {
      const a = desktopApp(s, { active: 'Matches' });
      const cx = a.x + a.w / 2;
      const cy = a.y + a.h / 2 - 40;
      ui.icon(d, 'alert', cx, cy - 60, 44);
      d.text(cx, cy, "This list isn't available anymore.", {
        size: 24,
        align: 'center',
      });
      ui.button(d, cx, cy + 56, 'Go to Matches', {
        variant: 'primary',
        center: true,
      });
      s.note(
        "If Sam ends the connection while you're on your shared list, the screen changes in place to this (navigation.md, real-time events). Back and the address lead here too."
      );
      s.note(
        "The same screen as Not found in states.excalidraw, with the shared list's words and a way to Matches."
      );
      s.note(
        'Privacy: it says nothing about why: ended, or an account deleted, read the same (P5). No notification is sent.'
      );
    }
  );

  // Pick one for us --------------------------------------------------------------------------------------
  B.heading(
    'Pick one for us',
    'A random title from the matches that fit the filters. Only the person who tapped sees the pick.'
  );
  B.frame('Pick one for us · D W · MATCH-5 MATCH-6', 'desktop', (s) => {
    sharedListDW(s);
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 10 });
    const dw = 640;
    const dh = 400;
    const dx = s.x + (s.w - dw) / 2;
    const dy = s.y + (s.h - dh) / 2;
    const c = ui.dialog(d, dx, dy, dw, dh, { title: 'Pick one for us' });
    ui.poster(d, dx + 24, c.body, 200, { title: false, heart: 'filled' });
    pickDetails(d, dx + 248, c.body + 8, dw - 272);
    d.text(
      dx + 248,
      dy + dh - 40,
      'Picked from 4 titles that fit your filters.',
      {
        size: 13,
        color: C.muted,
      }
    );
    s.note(
      'At random from the matches that fit the current filters, never from Watched. The pick is large: poster, facts, where to watch, Open and Trailer (MATCH-5).'
    );
    s.note(
      "Pick another doesn't repeat a title until every one that fits has been picked. Mark as watched is here too (MATCH-6)."
    );
    s.note(
      "Privacy: the pick is shown only to the person who tapped; it isn't sent to Sam (MATCH-5)."
    );
  });
  B.frame('Pick one for us · only one · M · MATCH-5', 'phone', (s) => {
    sharedListM(s, { filters: 3 });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const x = s.x + 16;
    const w = s.w - 32;
    const sh = 640;
    const c = ui.sheet(d, s.x, s.bottom - sh, s.w, sh, {
      title: 'Pick one for us',
    });
    ui.poster(d, s.x + (s.w - 150) / 2, c, 150, {
      title: false,
      heart: 'filled',
    });
    pickDetails(d, x, c + 240, w, { only: true, phone: true });
    ui.homeIndicator(d, s.x, s.bottom, s.w);
    s.note(
      'A sheet on the phone. With one title that fits, it says "There\'s only one, and it\'s this one." and Pick another is gone (MATCH-5).'
    );
    s.note('Privacy: as on desktop and web, only you see the pick.');
  });

  // It's a match -----------------------------------------------------------------------------------------
  B.heading(
    "It's a match!",
    'The celebration over whatever screen you liked from. Closing it leaves you there.'
  );
  B.frame("It's a match · D W · MATCH-1", 'desktop', (s) => {
    const a = desktopApp(s, { active: 'Home' });
    const x = a.x + 32;
    ui.button(d, x, a.y + 16, 'Back', { variant: 'ghost', icon: 'back' });
    titleHeader(d, x, a.y + 64, a.w - 64, { liked: true });
    celebration(s);
    s.note(
      'You just liked Dune: Part Two, which Sam already likes. It joins your shared list at once, and this appears over the title page (MATCH-1, decision 13).'
    );
    s.note(
      'See your matches opens the shared list; Keep browsing, Esc or a few seconds close it. Focus goes to See your matches, and screen readers hear "It\'s a match with Sam".'
    );
    s.note(
      "With reduced motion the same message appears without the burst (A11Y-8). Sam gets a notification (NOTIF-1); you don't, since you saw this."
    );
    s.note(
      'Privacy: it never says when Sam liked it (P2). That Sam likes this title is what a match means, and accepted (Privacy rules).'
    );
  });
  B.frame("It's a match · several people · M · MATCH-1", 'phone', (s) => {
    const a = phoneApp(s, { active: 'Home' });
    const y =
      a.y + ui.phoneHeader(d, a.x, a.y, a.w, { back: 'Home', right: ['more'] });
    titleHeader(d, a.x, y, a.w, { liked: true });
    celebration(s, {
      phone: true,
      people: ['S', 'J', 'R'],
      names: 'Sam, Jo and Robin',
    });
    s.note(
      'One Like can match with several connections at once. The message names all of them, with their photos (MATCH-1).'
    );
    s.note(
      'See your matches opens the Matches screen when there are several lists, and the shared list when there is one.'
    );
    s.note(
      'Privacy: each of them learns only about this match, each on their own list (P1).'
    );
  });
}
