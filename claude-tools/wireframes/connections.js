// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// matching.excalidraw (#159), part 1: the Connections screen with its three sections, muting and ending a
// connection, and making, sharing and scanning an invite; then matches.js adds the shared lists. Accepting an invite from a link, and the links
// that can't be used, are drawn in auth.excalidraw; confirmations, messages and offline in shell and
// states. Every frame has a "Privacy:" note: what it shows was checked against P1 to P6 in matching.md.
import { C, Doc, measure } from './lib';
import * as ui from './ui';
import { Board, desktopApp, pageTitle, phoneApp } from './frames';
import { heading, inviteLink, screenM } from './auth';
import drawMatches from './matches';
import drawPick from './pick';
import drawNotifications from './notifications';

/** Alex's connections (CONN-1): initial, name, since when, matches. Robin is muted (CONN-2). */
const PEOPLE = [
  { init: 'S', name: 'Sam', since: 'March', matches: 12 },
  { init: 'J', name: 'Jo', since: 'November', matches: 5 },
  { init: 'R', name: 'Robin', since: 'June', matches: 3, muted: true },
];

/** More people, to fill the screen at the limit of 20 connections. */
const MORE = ['Dev', 'Lee', 'Mia', 'Noor', 'Kai', 'Ana'].map((name) => ({
  init: name[0],
  name,
  since: 'October',
  matches: 2,
}));

/** The invites Alex sent and nobody has used yet (INVITE-3). */
const PENDING = [
  { code: '7Kp2xQ9m', made: 'Nov 10', until: 'Nov 17' },
  { code: 'Qm3v8Lr2', made: 'Nov 12', until: 'Nov 19' },
];

/** The invite the Invite someone dialog has just made. */
const FRESH = { code: 'Hx5nR8tq', made: 'Nov 14', until: 'Nov 21' };

/** Five invites waiting, the most at a time (INVITE-1). */
const FIVE = [
  ...PENDING,
  { code: 'Zt9aW4kd', made: 'Nov 12', until: 'Nov 19' },
  { code: 'Hc4wP7sn', made: 'Nov 13', until: 'Nov 20' },
  { code: 'Lb8rT2xe', made: 'Nov 13', until: 'Nov 20' },
];

/** The offline banner's text on these screens (the States table in matching.md). */
const OFFLINE = "You're offline. Matches may be out of date.";

/**
 * Draws a section's heading, with an optional count on the right.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The section's width.
 * @param {string} text - The heading.
 * @param {object} [o] - `right` (gray text at the right edge), `phone` (smaller).
 * @returns {number} The y under it, where the section's box starts.
 * @example
 * sectionTitle(d, 288, 140, 720, 'Pending invites', { right: '2 of 5' });
 * // → 172
 */
function sectionTitle(d, x, y, w, text, o = {}) {
  d.text(x, y, text, { size: o.phone ? 16 : 18 });
  if (o.right)
    d.text(x + w, y + 4, o.right, { size: 13, color: C.muted, align: 'right' });
  return y + (o.phone ? 28 : 32);
}

/**
 * Draws a rounded box for a section's rows, with a line between rows.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {number[]} heights - Each row's height.
 * @returns {number} The total height.
 * @example
 * rowsBox(d, 288, 172, 720, [68, 68]);
 * // → 136
 */
function rowsBox(d, x, y, w, heights) {
  const h = heights.reduce((t, n) => t + n, 0);
  d.rect(x, y, w, h, { r: 10, rough: 1, fill: C.white, stroke: C.line });
  let ry = y;
  heights.slice(0, -1).forEach((n) => {
    ry += n;
    d.line(
      [
        [x + 12, ry],
        [x + w - 12, ry],
      ],
      { stroke: C.faint }
    );
  });
  return h;
}

/**
 * Draws one connection: photo, name, a muted bell when muted, "Connected since March · 12 matches", and ⋯
 * for its menu (CONN-1, CONN-2).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The row's left edge.
 * @param {number} y - The row's top edge.
 * @param {number} w - The row's width.
 * @param {object} p - The person, from PEOPLE.
 * @param {object} [o] - `phone` (64 px rows, 44 pt targets), `open` (its menu is open).
 * @returns {{ x: number, y: number, w: number, h: number }} The row's box.
 * @example
 * personRow(d, 288, 293, 720, PEOPLE[0]);
 * // → { x: 288, y: 293, w: 720, h: 68 }
 */
function personRow(d, x, y, w, p, o = {}) {
  const h = o.phone ? 64 : 68;
  const cy = y + h / 2;
  ui.avatar(d, x + 38, cy, 44, p.init);
  d.text(x + 76, cy - 21, p.name, { size: 16 });
  if (p.muted)
    ui.icon(d, 'bell-off', x + 76 + measure(p.name, 16).w + 14, cy - 11, 14, {
      color: C.muted,
    });
  d.text(x + 76, cy + 3, `Connected since ${p.since} · ${p.matches} matches`, {
    size: 13,
    color: C.muted,
  });
  ui.iconButton(d, x + w - 30, cy, 'more', {
    target: o.phone ? 44 : 32,
    outline: o.open,
    fill: o.open ? C.mid : undefined,
  });
  return { x, y, w, h };
}

/**
 * Draws an invite waiting for your answer, with the same Accept and Decline as the invite screen
 * (INVITE-6). Desktop and web put the buttons on the right; the phone puts them under the text.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} [o] - `phone`, `disabled` (offline).
 * @returns {number} Its height.
 * @example
 * inviteForYou(d, 288, 153, 720);
 * // → 76
 */
function inviteForYou(d, x, y, w, o = {}) {
  const text = 'Priya wants to find things to watch with you';
  const until = 'Works until Nov 17';
  const bo = { disabled: o.disabled };
  if (!o.phone) {
    const h = 76;
    rowsBox(d, x, y, w, [h]);
    ui.avatar(d, x + 38, y + h / 2, 44, 'P');
    d.text(x + 76, y + h / 2 - 21, text, { size: 15 });
    d.text(x + 76, y + h / 2 + 3, until, { size: 13, color: C.muted });
    ui.button(d, x + w - 16 - 100, y + h / 2 - 18, 'Decline', {
      w: 100,
      ...bo,
    });
    ui.button(d, x + w - 16 - 208, y + h / 2 - 18, 'Accept', { w: 100, ...bo });
    return h;
  }
  const t = d.text(x + 76, y + 14, text, { size: 15, wrap: w - 92 });
  d.text(x + 76, y + 18 + t.height, until, { size: 13, color: C.muted });
  ui.avatar(d, x + 38, y + 36, 44, 'P');
  const by = y + 18 + t.height + 30;
  const bw = (w - 44) / 2;
  ui.button(d, x + 16, by, 'Accept', { w: bw, size: 'lg', ...bo });
  ui.button(d, x + 28 + bw, by, 'Decline', { w: bw, size: 'lg', ...bo });
  const h = by + 48 + 16 - y;
  d.rect(x, y, w, h, { r: 10, rough: 1, stroke: C.line });
  return h;
}

/**
 * Draws an invite you sent: its link, when it was made and until when it works, Copy link and Revoke
 * (INVITE-3). Nothing says whether it was opened or declined (P3).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The row's left edge.
 * @param {number} y - The row's top edge.
 * @param {number} w - The row's width.
 * @param {object} p - The invite, from PENDING.
 * @param {object} [o] - `phone` (the dates only, no link), `disabled` (offline: Revoke can't be used).
 * @returns {number} The row's height.
 * @example
 * pendingRow(d, 288, 561, 720, PENDING[0]);
 * // → 68
 */
function pendingRow(d, x, y, w, p, o = {}) {
  const h = o.phone ? 64 : 68;
  const cy = y + h / 2;
  d.circle(x + 38, cy, 44, { stroke: C.line, dash: true });
  ui.icon(d, 'person', x + 38, cy, 18, { color: C.muted });
  // the phone has no room for the link; the date it stops working tells invites apart
  d.text(x + 76, cy - 21, o.phone ? `Until ${p.until}` : `…/invite/${p.code}`, {
    size: 15,
  });
  d.text(
    x + 76,
    cy + 3,
    o.phone ? `Made ${p.made}` : `Made ${p.made} · works until ${p.until}`,
    { size: 13, color: C.muted }
  );
  const revoke = measure('Revoke', 13).w + 20;
  const copy = measure('Copy link', 13).w + 20;
  ui.button(d, x + w - 12 - revoke, cy - 14, 'Revoke', {
    size: 'sm',
    variant: 'ghost',
    w: revoke,
    disabled: o.disabled,
  });
  ui.button(d, x + w - 12 - revoke - 8 - copy, cy - 14, 'Copy link', {
    size: 'sm',
    w: copy,
  });
  return h;
}

/**
 * Draws the Connections screen on desktop and web or on the phone: Invite someone at the top, then
 * Invites for you, Connections and Pending invites, in that order (CONN-1).
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `phone`, `invites` (false hides Invites for you), `people` (PEOPLE), `pending`
 *   (PENDING), `open` (the index of the connection whose menu is open), `offline`, `limit` (20
 *   connections: Invite someone is disabled with the reason), `badges` (the sidebar's, as for
 *   `ui.sidebar`; the Connections dot shows only while Invites for you does).
 * @returns {{ a: object, rows: object[], y: number }} The content area, each connection row's box, and the
 *   y under the last section.
 * @example
 * connectionsScreen(s).rows[0];
 * // → { x: 288, y: 293, w: 720, h: 68 } in a desktop frame at (16, 16)
 */
function connectionsScreen(s, o = {}) {
  const { d } = s;
  const phone = !!o.phone;
  const people = o.people ?? PEOPLE;
  const pending = o.pending ?? PENDING;
  const off = { disabled: !!o.offline };
  let a;
  let x;
  let w;
  let y;
  if (phone) {
    a = phoneApp(s, { active: 'Matches' });
    x = a.x + 16;
    w = a.w - 32;
    y =
      a.y +
      ui.phoneHeader(d, a.x, a.y, a.w, {
        back: 'Matches',
        title: 'Connections',
      });
    if (o.offline) y += ui.offlineBanner(d, a.x, y, a.w, { text: OFFLINE });
    y += 12;
    const bw = (w - 12) / 2;
    ui.button(d, x, y, 'Invite someone', {
      variant: 'primary',
      icon: 'plus',
      size: 'lg',
      w: bw,
      disabled: o.offline || o.limit,
    });
    ui.button(d, x + bw + 12, y, 'Scan a code', {
      icon: 'camera',
      size: 'lg',
      w: bw,
      ...off,
    });
    y += 48 + 12;
    if (o.limit) {
      const t = d.text(
        x,
        y,
        "You've reached 20 connections. End one to invite someone new.",
        { size: 13, color: C.muted, wrap: w }
      );
      y += t.height + 12;
    }
    y += 12;
  } else {
    a = desktopApp(s, {
      active: 'Connections',
      badges: {
        Connections: o.invites === false ? null : '',
        ...o.badges,
      },
    });
    x = a.x + 32;
    w = Math.min(a.w - 64, 720);
    y = a.y;
    if (o.offline) y += ui.offlineBanner(d, a.x, y, a.w, { text: OFFLINE });
    const top = y + 24;
    y = pageTitle(d, x, top, 'Connections');
    ui.button(d, x + w - 160, top + 2, 'Invite someone', {
      variant: 'primary',
      icon: 'plus',
      w: 160,
      disabled: o.offline || o.limit,
    });
  }
  const gap = phone ? 24 : 32;
  if (o.invites !== false) {
    y = sectionTitle(d, x, y, w, 'Invites for you', { phone });
    y += inviteForYou(d, x, y, w, { phone, ...off }) + gap;
  }
  y = sectionTitle(d, x, y, w, 'Connections', {
    phone,
    right: o.limit ? '20 of 20' : undefined,
  });
  const rows = [];
  const rh = phone ? 64 : 68;
  const shown = people.filter(
    (_, i) => !phone || y + (i + 1) * rh < a.bottom - 8
  );
  rowsBox(
    d,
    x,
    y,
    w,
    shown.map(() => rh)
  );
  shown.forEach((p, i) => {
    rows.push(personRow(d, x, y + i * rh, w, p, { phone, open: o.open === i }));
  });
  y += shown.length * rh + gap;
  if (pending.length) {
    y = sectionTitle(d, x, y, w, 'Pending invites', {
      phone,
      right: `${pending.length} of 5`,
    });
    rowsBox(
      d,
      x,
      y,
      w,
      pending.map(() => rh)
    );
    pending.forEach((p, i) =>
      pendingRow(d, x, y + i * rh, w, p, { phone, ...off })
    );
    y += pending.length * rh;
  }
  return { a, rows, y };
}

/**
 * Draws the Invite someone dialog's or sheet's middle: what the link is for, the link with Copy link, and
 * how long it works (INVITE-1).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} [o] - `link` and `until`, as for `inviteLink`.
 * @returns {number} The y under it.
 * @example
 * inviteBody(d, 424, 266, 432);
 * // → 407.5 (the text takes two lines)
 */
function inviteBody(d, x, y, w, o = {}) {
  const t = d.text(
    x,
    y,
    "Send this link to the person you watch with. When they accept, you'll both see the titles you both like.",
    { size: 15, color: C.text, wrap: w }
  );
  return inviteLink(d, { x, y: y + t.height + 16, w }, o);
}

/**
 * Draws the phone camera's view for Scan a code: the picture, a square to aim with, and what to do.
 *
 * @param {object} s - The phone screen, from `Board.frame`.
 * @returns {void}
 * @example
 * cameraView(s);
 */
function cameraView(s) {
  const { d } = s;
  const a = phoneApp(s, { tabs: false });
  d.rect(a.x, a.y, a.w, s.bottom - a.y - 34, { fill: C.mid, stroke: C.mid });
  ui.iconButton(d, a.x + 30, a.y + 26, 'close', {
    target: 44,
    outline: true,
    fill: C.white,
  });
  d.text(a.x + a.w / 2, a.y + 14, 'Scan a code', { size: 17, align: 'center' });
  const sq = 240;
  const sx = a.x + (a.w - sq) / 2;
  const sy = a.y + 150;
  const k = 36;
  [
    [sx, sy, 1, 1],
    [sx + sq, sy, -1, 1],
    [sx, sy + sq, 1, -1],
    [sx + sq, sy + sq, -1, -1],
  ].forEach(([cx, cy, dx, dy]) =>
    d.line(
      [
        [cx + dx * k, cy],
        [cx, cy],
        [cx, cy + dy * k],
      ],
      { stroke: C.ink, sw: 4 }
    )
  );
  const lx = a.x + 40;
  d.rect(lx - 12, sy + sq + 40, a.w - 56, 64, {
    r: 12,
    fill: C.white,
    stroke: C.white,
    opacity: 85,
  });
  d.text(
    a.x + a.w / 2,
    sy + sq + 52,
    "Point the camera at the QR code\non your person's phone.",
    { size: 15, align: 'center' }
  );
}

/**
 * Builds matching.excalidraw: connections and invites, then the parts that come later (#159).
 *
 * @returns {import('./lib').Doc} The drawing.
 * @example
 * buildMatching().elements.filter((e) => e.type === 'frame').length;
 * // → 42 (15 here, 14 from matches.js, 4 from pick.js, 9 from notifications.js)
 */
export default function buildMatching() {
  const d = new Doc('matching');
  const B = new Board(d);

  // Connections -------------------------------------------------------------------------------------------
  B.heading(
    'Connections',
    "Invites for you, your connections, and the invites you sent. Opening an invite link, and links that don't work, are in auth.excalidraw."
  );
  B.frame(
    'Connections · D W · CONN-1 CONN-2 INVITE-3 INVITE-6',
    'desktop',
    (s) => {
      connectionsScreen(s);
      s.note(
        'Three sections, in this order: Invites for you (only when one is waiting), Connections, Pending invites. Invite someone sits at the top (CONN-1).'
      );
      s.note(
        'Invites for you has the same Accept and Decline as the invite screen, equally easy, until the invite expires (INVITE-6). The sidebar dot stays while one waits.'
      );
      s.note(
        "Robin is muted: a struck-through bell after the name (CONN-2). The word Muted is in the row's name for screen readers, so the icon isn't the only cue."
      );
      s.note(
        'Each pending invite shows its link, when it was made and when it stops working, with Copy link and Revoke. "2 of 5": at most 5 wait at a time (INVITE-1).'
      );
      s.note(
        'Privacy: each connection shows a photo, a name, since when and the number of matches, nothing more (P4): no Likes count, no activity, no "last seen" (P1). A pending invite never says it was opened or declined (P3).'
      );
    }
  );
  B.frame(
    'Connections · M · CONN-1 INVITE-2 INVITE-3 INVITE-6',
    'phone',
    (s) => {
      connectionsScreen(s, { phone: true, pending: PENDING.slice(0, 1) });
      s.note(
        'On the phone Connections opens from the Matches tab, under Back (navigation.md). While an invite waits for you, the Matches tab carries a dot (INVITE-6; shell.excalidraw, App shell · tabs).'
      );
      s.note(
        "Scan a code opens the camera inside the app, for an invite shown as a QR code on the other person's phone (INVITE-2)."
      );
      s.note(
        'The same sections and the same privacy as on desktop and web (P1, P3, P4).'
      );
    }
  );
  B.frame('Connections · no connections · D W · CONN-1', 'desktop', (s) => {
    const a = desktopApp(s, {
      active: 'Connections',
      badges: { Matches: null, Connections: null },
    });
    const x = a.x + 32;
    pageTitle(d, x, a.y + 24, 'Connections');
    const cx = a.x + a.w / 2;
    const cy = a.y + a.h / 2 - 60;
    d.circle(cx, cy - 40, 72, { stroke: C.line });
    ui.icon(d, 'people', cx, cy - 40, 36);
    d.text(
      cx,
      cy + 16,
      "Invite the person you watch with. You'll see what you both want to watch.",
      { size: 17, align: 'center', wrap: 420 }
    );
    ui.button(d, cx, cy + 80, 'Invite someone', {
      variant: 'primary',
      icon: 'plus',
      center: true,
    });
    s.note(
      "The empty state from states.excalidraw (Empty · with an action), with the words of CONN-1. Invite someone moves from the top into the middle, so there's one obvious action."
    );
    s.note(
      'Invites for you and Pending invites still show above and below when there are any. Matches with no connections shows this same empty state (MATCH-2).'
    );
    s.note('Privacy: nothing to show, so nothing to check.');
  });
  B.frame('Connections · at the limit · M · CONN-1 INVITE-1', 'phone', (s) => {
    connectionsScreen(s, {
      phone: true,
      limit: true,
      invites: false,
      pending: [],
      people: [...PEOPLE, ...MORE],
    });
    s.note(
      'At 20 connections Invite someone is disabled, and the line under it says why and what to do (CONN-1).'
    );
    s.note(
      'Scan a code still works: opening the other person\'s invite then says "One of you has reached the limit of 20 connections." (INVITE-5, auth.excalidraw).'
    );
    s.note(
      "Privacy: only your own count is shown, never the other person's (P4)."
    );
  });
  B.frame(
    'Connections · offline · M · CONN-1 INVITE-3 INVITE-6',
    'phone',
    (s) => {
      connectionsScreen(s, {
        phone: true,
        offline: true,
        people: PEOPLE.slice(0, 2),
        pending: PENDING.slice(0, 1),
      });
      s.note(
        'Offline, the screen opens as last seen with "Matches may be out of date." Inviting, scanning, accepting, declining and revoking are disabled, for the reason the banner gives (States table).'
      );
      s.note(
        'Copy link still works: the link is on the device. The connection menu opens, but End connection is disabled too.'
      );
      s.note('Privacy: as on the main frame (P1, P3, P4).');
    }
  );
  B.frame('Connections · invite revoked · D W · INVITE-3', 'desktop', (s) => {
    const { a } = connectionsScreen(s, { pending: PENDING.slice(1) });
    ui.message(d, a.x + a.w / 2, s.bottom - 72, 'Invite revoked.', {
      action: 'Undo',
      icon: 'check',
    });
    s.note(
      'Revoke asks nothing: the invite leaves the list at once, with Undo for 5 seconds. After that the link stops working (INVITE-3).'
    );
    s.note(
      'Whoever opens a revoked link reads "This invite doesn\'t work anymore", the same words as a used or wrong one (INVITE-5).'
    );
    s.note("Privacy: the other person isn't told it was revoked (P3).");
  });

  // Muting and ending ------------------------------------------------------------------------------------
  B.heading(
    'Muting and ending a connection',
    'The connection menu, and the confirmation before a shared list is deleted. Reconnecting is a new invite (CONN-4).'
  );
  B.frame('Connection menu · D W · CONN-2 CONN-3', 'desktop', (s) => {
    const { rows } = connectionsScreen(s, { open: 0 });
    s.flush();
    const r = rows[0];
    ui.menu(
      d,
      r.x + r.w - 260,
      r.y + r.h - 10,
      240,
      [
        { text: 'See your matches', icon: 'matches' },
        { text: 'Mute', icon: 'bell-off' },
        { sep: true },
        { text: 'End connection…', icon: 'trash' },
      ],
      { focus: 1 }
    );
    s.note(
      '⋯ or a right-click on the row opens the menu. See your matches opens your shared list with Sam.'
    );
    s.note(
      "Mute stops every alert from this connection: system, push and in-app. Its notifications still appear in the list but don't count as unread, and the shared list keeps updating (CONN-2)."
    );
    s.note(
      'End connection… is last, after a separator, and marked by its word and icon, as a destructive action. The … says it asks first (CONN-3).'
    );
    s.note('Privacy: only you know you muted someone (CONN-2).');
  });
  B.frame('Connection menu · M · CONN-2 CONN-3', 'phone', (s) => {
    connectionsScreen(s, { phone: true, pending: PENDING.slice(0, 1) });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const sh = 66 + 3 * 52 + 9 + 8 + 34;
    const c = ui.sheet(d, s.x, s.bottom - sh, s.w, sh, { title: 'Robin' });
    ui.menu(
      d,
      s.x + 8,
      c - 8,
      s.w - 16,
      [
        { text: 'See your matches', icon: 'matches' },
        { text: 'Unmute', icon: 'bell' },
        { sep: true },
        { text: 'End connection…', icon: 'trash' },
      ],
      { bare: true, rowH: 52, size: 16 }
    );
    ui.homeIndicator(d, s.x, s.bottom, s.w);
    s.note(
      '⋯ or a long press on the row opens the menu as a sheet, with the name on top. Robin is muted, so the row says Unmute (CONN-2).'
    );
    s.note(
      'Settings → Notifications also lists muted connections, each with Unmute (SET-3).'
    );
    s.note('Privacy: muting is never shown to Robin (CONN-2).');
  });
  const endBody =
    'Your shared list (12 matches, 3 watched) is deleted for both of you. Your Likes and your lists stay.';
  B.frame('End a connection · D W · CONN-3 CONN-4', 'desktop', (s) => {
    connectionsScreen(s);
    ui.confirm(s, {
      title: 'End your connection with Sam?',
      body: endBody,
      action: 'End connection',
      w: 460,
    });
    s.note(
      'The confirmation from shell.excalidraw: it names what is lost (the shared list, with its numbers) and what stays. Cancel has the focus first (CONN-3).'
    );
    s.note(
      'No Undo: the list is deleted at once, for both people (decision 6). Sam leaves the list, and a message says "Your connection with Sam has ended."'
    );
    s.note(
      'To connect again, either person sends a new invite. The list is rebuilt from current Likes; Watched starts empty (CONN-4).'
    );
    s.note(
      'Privacy: Sam gets no notification. Their connection and list disappear within a few seconds if their app is open, or when they next open it (P5).'
    );
  });
  B.frame('End a connection · M · CONN-3', 'phone', (s) => {
    connectionsScreen(s, { phone: true, pending: PENDING.slice(0, 1) });
    ui.confirm(s, {
      phone: true,
      title: 'End your connection with Sam?',
      body: endBody,
      action: 'End connection',
    });
    s.note(
      "The system's own alert, as for deleting a list (shell.excalidraw, Confirmation · M). Cancel comes first; End connection is marked as destructive the platform's way."
    );
    s.note("Privacy: as on desktop and web, Sam isn't told (P5).");
  });

  // Inviting --------------------------------------------------------------------------------------------
  B.heading(
    'Inviting someone',
    'Making a link from Connections, and scanning one on the phone. Onboarding draws the same link, and the QR code (auth.excalidraw).'
  );
  B.frame('Invite someone · D W · INVITE-1', 'desktop', (s) => {
    connectionsScreen(s, { pending: [...PENDING, FRESH] });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 10 });
    const dw = 480;
    const dh = 276;
    const dx = s.x + (s.w - dw) / 2;
    const dy = s.y + (s.h - dh) / 2;
    const c = ui.dialog(d, dx, dy, dw, dh, { title: 'Invite someone' });
    inviteBody(d, dx + 24, c.body, dw - 48, {
      link: `movie-mates…/invite/${FRESH.code}`,
      until: FRESH.until,
    });
    d.textMid(dx + 24, dy + dh - 42, '3 of 5 invites waiting', {
      size: 13,
      color: C.muted,
    });
    ui.button(d, dx + dw - 24 - 80, dy + dh - 60, 'Done', {
      variant: 'primary',
      w: 80,
    });
    s.note(
      "The link is made when the dialog opens, with a long random code that can't be guessed. It works once, for 7 days (INVITE-1)."
    );
    s.note(
      'Copy link says "Copied" for a moment. On the web, Share… sits next to it where the browser can share; the desktop app has Copy link only.'
    );
    s.note(
      'The new invite joins Pending invites as soon as the link exists, so closing the dialog without copying still leaves it there to copy or revoke.'
    );
    s.note(
      'Privacy: the dialog says what the link shows. Whoever opens it sees your name and photo only (P4).'
    );
  });
  B.frame('Invite someone · M · INVITE-1 INVITE-2', 'phone', (s) => {
    connectionsScreen(s, { phone: true, pending: [FRESH] });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const x = s.x + 16;
    const w = s.w - 32;
    const sh = 66 + 64 + 88 + 4 + 48 + 34;
    const c = ui.sheet(d, s.x, s.bottom - sh, s.w, sh, {
      title: 'Invite someone',
    });
    const y =
      inviteBody(d, x, c, w, {
        link: `movie-mates…/invite/${FRESH.code}`,
        until: FRESH.until,
      }) + 4;
    const bw = (w - 12) / 2;
    ui.button(d, x, y, 'Share…', { size: 'lg', w: bw });
    ui.button(d, x + bw + 12, y, 'Show QR code', { size: 'lg', w: bw });
    ui.homeIndicator(d, s.x, s.bottom, s.w);
    s.note(
      'A sheet over Connections. Share… opens the phone\'s share sheet with "Let\'s find something to watch together on Movie Mates: …" (INVITE-1).'
    );
    s.note(
      'Show QR code is for the person sitting next to you, at full brightness: drawn in auth.excalidraw as Onboarding · QR code · M (INVITE-2).'
    );
    s.note(
      'Privacy: the same link and the same line as on desktop and web (P4).'
    );
  });
  B.frame(
    'Invite someone · five waiting · D W · INVITE-1 INVITE-3',
    'desktop',
    (s) => {
      connectionsScreen(s, { invites: false, pending: FIVE });
      s.flush();
      ui.scrim(d, s.x, s.y, s.w, s.h, { r: 10 });
      const dw = 480;
      const dh = 66 + 20 + 16 + FIVE.length * 48 + 16 + 36 + 24;
      const dx = s.x + (s.w - dw) / 2;
      const dy = s.y + (s.h - dh) / 2;
      const c = ui.dialog(d, dx, dy, dw, dh, { title: 'Invite someone' });
      d.text(
        dx + 24,
        c.body,
        'You have 5 invites waiting. Revoke one to make a new link.',
        { size: 15, color: C.text, wrap: dw - 48 }
      );
      let y = c.body + 20 + 16;
      FIVE.forEach((p, i) => {
        if (i)
          d.line(
            [
              [dx + 24, y],
              [dx + dw - 24, y],
            ],
            { stroke: C.faint }
          );
        d.textMid(dx + 24, y + 24, `…/invite/${p.code}`, { size: 14 });
        d.textMid(dx + 200, y + 24, `Made ${p.made}`, {
          size: 13,
          color: C.muted,
        });
        ui.button(d, dx + dw - 24 - 76, y + 10, 'Revoke', {
          size: 'sm',
          variant: 'ghost',
          w: 76,
        });
        y += 48;
      });
      ui.button(d, dx + dw - 24 - 80, dy + dh - 60, 'Close', { w: 80 });
      s.note(
        'The sixth invite asks you to revoke one first, in the same dialog. Revoking one makes the new link at once (INVITE-1).'
      );
      s.note(
        "An invite also leaves when it's accepted or expires, so the limit clears itself within 7 days (INVITE-3)."
      );
      s.note(
        'Privacy: as in Pending invites, nothing says which were opened (P3).'
      );
    }
  );
  B.frame('Scan a code · M · INVITE-2', 'phone', (s) => {
    cameraView(s);
    s.note(
      'Full screen, with the camera inside the app and no tab bar. The phone asks for camera access the first time, with a line on why (INVITE-2).'
    );
    s.note(
      'A Movie Mates invite opens its screen at once: Accept or decline · M in auth.excalidraw (INVITE-4). Any other code says "This isn\'t a Movie Mates invite." and keeps scanning.'
    );
    s.note("The phone's own camera app opens the same link (INVITE-2).");
    s.note(
      'Privacy: the camera picture never leaves the phone; only the invite code is read.'
    );
  });
  B.frame('Scan a code · no camera access · M · INVITE-2', 'phone', (s) => {
    const c = screenM(s, { back: 'Connections' });
    const cy = c.y + 60;
    d.circle(c.cx, cy, 88, { stroke: C.line });
    ui.icon(d, 'camera', c.cx, cy, 40);
    const y = heading(
      d,
      { ...c, y: cy + 72 },
      "Movie Mates can't use the camera",
      'To scan a code, allow camera access in Settings. Or ask your person to send you the link.',
      { size: 24 }
    );
    ui.button(d, c.x, y, 'Open Settings', {
      variant: 'primary',
      size: 'lg',
      w: c.w,
    });
    s.note(
      'When camera access was refused, Scan a code says so and opens the system settings, instead of a black camera. The invite link still works without it (INVITE-2).'
    );
    s.note('Privacy: nothing to check; no one else is involved yet.');
  });
  drawMatches(B, d);
  drawPick(B, d);
  drawNotifications(B, d);
  return d;
}
