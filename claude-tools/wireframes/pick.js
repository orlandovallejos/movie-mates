// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// matching.excalidraw (#159), part 3: "pick one for us" and the match celebration. connections.js calls
// drawPick after the match frames. Every frame has a "Privacy:" note, checked against P1 to P6 in
// matching.md.
import { C, measure, wrap } from './lib';
import * as ui from './ui';
import { desktopApp, phoneApp } from './frames';
import { titleHeader } from './browse';
import { pair, sharedListDW, sharedListM } from './matches';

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
 * Adds part 3 of matching.excalidraw to the board: pick one for us and the celebration (#159).
 *
 * @param {import('./frames').Board} B - The board, after the match frames.
 * @param {import('./lib').Doc} d - The drawing.
 * @returns {void}
 * @example
 * drawPick(B, d);
 * // adds 4 frames
 */
export default function drawPick(B, d) {
  // Pick one for us --------------------------------------------------------------------------------------
  B.heading(
    'Pick one for us',
    'A random title from the matches that fit the filters. Only the person who tapped sees the pick.'
  );
  B.frame('Pick one for us · D W · MATCH-5 MATCH-6', 'desktop', (s) => {
    sharedListDW(s, {
      picks: [2, 6, 8, 10],
      tags: { 0: 'New' },
      filters: { type: 'Movies', genre: 'Comedy, Drama', count: '4 of 12' },
    });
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
      'Robin is muted, and still named here: muting stops alerts from Robin (CONN-2), but you made this match yourself, on this screen.'
    );
    s.note(
      'Privacy: each of them learns only about this match, each on their own list (P1), and nothing says when they liked it (P2).'
    );
  });
}
