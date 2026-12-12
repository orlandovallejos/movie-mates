// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// matching.excalidraw (#159), part 4: notifications. The list (NOTIF-5) and where notifications arrive on
// each client (NOTIF-4): a system notification on desktop, a message in the page on the web, push on the
// phone and the permission it asks for first. connections.js calls drawNotifications after drawPick.
// The bell is in shell.excalidraw, which draws the same panel and list with notificationsDW and
// notificationsM. Every frame has a "Privacy:" note, checked against P1 to P6 in matching.md.
import { C, measure, wrap } from './lib';
import * as ui from './ui';
import { desktopApp, homeHeader, phoneApp } from './frames';
import { sharedListDW } from './matches';

/**
 * Alex's notifications, newest first. The first is a group (NOTIF-3). Robin is muted, so Robin's entry never
 * counts as unread (CONN-2).
 */
const ITEMS = [
  {
    init: 'S',
    text: '3 new matches with Sam: Dune: Part Two, Past Lives and 1 more',
    when: '12 min',
    unread: true,
  },
  {
    init: 'J',
    text: 'Jo accepted your invite. You have 5 matches already.',
    when: '2 h',
    unread: true,
  },
  { init: 'S', text: 'New match with Sam: Arrival', when: 'Yesterday' },
  {
    init: 'R',
    text: 'New match with Robin: Fleabag',
    when: 'Mon',
    muted: true,
  },
];

/** The empty list's words (NOTIF-5). */
const EMPTY = "Nothing yet. You'll see new matches and accepted invites here.";

/**
 * Draws one entry of the notification list: the photo, the text, when, and the unread dot.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} it - An entry of ITEMS.
 * @param {object} [o] - `phone` (larger type).
 * @returns {number} Its height.
 * @example
 * entry(d, 256, 120, 400, ITEMS[2]);
 * // → 64
 */
function entry(d, x, y, w, it, o = {}) {
  const size = o.phone ? 15 : 14;
  const text = wrap(it.text, size, w - 120);
  const th = measure(text, size).h;
  const h = Math.max(o.phone ? 68 : 64, 12 + th + 6 + size + 12);
  d.group(() => {
    if (it.unread)
      d.rect(x + 8, y, w - 16, h, { r: 8, fill: C.faint, stroke: C.faint });
    ui.avatar(d, x + 40, y + h / 2, o.phone ? 44 : 40, it.init);
    d.text(x + 72, y + 12, text, { size });
    const sub = it.unread ? `New · ${it.when}` : it.when;
    d.text(x + 72, y + 18 + th, sub, { size: size - 2, color: C.muted });
    if (it.muted) ui.icon(d, 'bell-off', x + w - 28, y + h / 2, 16);
    if (it.unread)
      d.circle(x + w - 28, y + h / 2, 10, { fill: C.ink, stroke: C.ink });
  });
  return h;
}

/**
 * Draws the empty list: a bell in a circle and the story's words, centered.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} cx - The center, across.
 * @param {number} y - The top edge.
 * @param {number} w - The width the text may take.
 * @returns {void}
 * @example
 * emptyList(d, 446, 300, 320);
 */
function emptyList(d, cx, y, w) {
  d.circle(cx, y + 40, 80, { stroke: C.line });
  ui.icon(d, 'bell', cx, y + 40, 32);
  d.text(cx, y + 100, wrap(EMPTY, 15, w), {
    size: 15,
    align: 'center',
    color: C.text,
  });
}

/**
 * Draws the notification panel beside the sidebar, over Home: the title, Mark all as read, Close and the
 * entries, or the empty list. shell.excalidraw draws it too, so both files show the same panel.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `empty`.
 * @returns {{ x: number, y: number, w: number }} The panel.
 * @example
 * notificationsDW(s).w;
 * // → 400
 */
export function notificationsDW(s, o = {}) {
  const { d } = s;
  const a = desktopApp(s, {
    active: 'Home',
    badges: o.empty ? { Notifications: null } : undefined,
  });
  const top = homeHeader(d, a);
  ui.grid(d, top.x, top.y, top.w, { n: 12, maxY: a.bottom - 8, hover: -1 });
  const pw = 400;
  d.rect(a.x, a.y, pw, a.h, { fill: C.white, stroke: C.ink, sw: 1.5 });
  d.text(a.x + 20, a.y + 20, 'Notifications', { size: 20 });
  ui.iconButton(d, a.x + pw - 28, a.y + 32, 'close', { size: 16, target: 32 });
  if (o.empty) {
    emptyList(d, a.x + pw / 2, a.y + 220, pw - 64);
  } else {
    ui.button(d, a.x + 12, a.y + 56, 'Mark all as read', {
      variant: 'ghost',
      icon: 'check',
      size: 'sm',
    });
    let y = a.y + 100;
    ITEMS.forEach((it) => {
      y += entry(d, a.x, y, pw, it) + 8;
    });
  }
  return { x: a.x, y: a.y, w: pw };
}

/**
 * Draws the notification list as a full screen on the phone, or the empty list. shell.excalidraw draws it too.
 *
 * @param {object} s - The phone screen, from `Board.frame`.
 * @param {object} [o] - `empty`.
 * @returns {void}
 * @example
 * notificationsM(s, { empty: true });
 * // draws the large title and the bell with the empty list's words
 */
export function notificationsM(s, o = {}) {
  const { d } = s;
  const a = phoneApp(s, { active: 'Home' });
  const hh = ui.phoneHeader(d, a.x, a.y, a.w, {
    back: 'Home',
    title: 'Notifications',
    // The large title leaves the top row free for "Mark all as read", which crowds a centered title
    large: true,
    right: o.empty ? [] : [{ text: 'Mark all as read' }],
  });
  if (o.empty) {
    emptyList(d, a.x + a.w / 2, a.y + 220, a.w - 64);
    return;
  }
  let y = a.y + hh + 8;
  ITEMS.forEach((it) => {
    y += entry(d, a.x, y, a.w, it, { phone: true }) + 8;
  });
}

/**
 * Draws a notification the way the system shows it: the app's mark and name, when, the text, and the
 * poster on the right when there is one.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} n - `title` (bold first line), `text`, `when`, `poster` (draw one).
 * @returns {number} Its height.
 * @example
 * systemCard(d, 900, 60, 360, {
 *   title: 'New match with Sam',
 *   text: 'Dune: Part Two',
 *   when: 'now',
 *   poster: true,
 * });
 * // → 91.5 (one line of text)
 */
function systemCard(d, x, y, w, n) {
  const tw = w - 32 - (n.poster ? 52 : 0);
  const text = wrap(n.text, 14, tw - 36);
  const h = Math.max(84, 40 + 20 + measure(text, 14).h + 14);
  d.group(() => {
    d.rect(x, y, w, h, { r: 16, fill: C.fill, stroke: C.line });
    ui.logo(d, x + 14, y + 10, { iconOnly: true });
    d.text(x + 50, y + 14, 'MOVIE MATES', { size: 11, color: C.muted });
    d.text(x + w - 16, y + 14, n.when, {
      size: 11,
      color: C.muted,
      align: 'right',
    });
    d.text(x + 50, y + 36, n.title, { size: 14 });
    d.text(x + 50, y + 56, text, { size: 14, color: C.text });
    if (n.poster)
      ui.poster(d, x + w - 48, y + 32, 32, { title: false, heart: false });
  });
  return h;
}

/**
 * Adds part 4 of matching.excalidraw to the board: the notification list and where notifications arrive
 * (#159).
 *
 * @param {import('./frames').Board} B - The board, after the match frames.
 * @param {import('./lib').Doc} d - The drawing.
 * @returns {void}
 * @example
 * drawNotifications(B, d);
 * // adds 9 frames
 */
export default function drawNotifications(B, d) {
  // The list ------------------------------------------------------------------------------------------------
  B.heading(
    'Notifications',
    'The list, and where notifications arrive on each client. The bell and the panel first appear in shell.excalidraw.'
  );
  B.frame('Notifications · D W · NOTIF-2 NOTIF-3 NOTIF-5', 'desktop', (s) => {
    notificationsDW(s);
    s.note(
      'The last 30 days, newest first. Matches with the same person within 10 minutes are one entry: "3 new matches with Sam: Dune: Part Two, Past Lives and 1 more" (NOTIF-3). Each person is grouped on their own.'
    );
    s.note(
      'Opening an entry marks it read and goes where its notification goes: a match to the shared list with the title highlighted, an accepted invite to the new list. A grouped entry rings its newest title; the others already show New. Mark all as read clears the dots and the bell.'
    );
    s.note(
      "Robin is muted: Robin's entries still appear, with the struck-through bell, but never count as unread (CONN-2). A connection that ends takes its entries with it (P5)."
    );
    s.note(
      "Privacy: an entry names the title you both like and when it became a match, never when either of you liked it (P2). There's no entry for a declined or expired invite (P3)."
    );
  });
  B.frame('Notifications · empty · D W · NOTIF-5', 'desktop', (s) => {
    notificationsDW(s, { empty: true });
    s.note(
      'The bell has no number, and Mark all as read is hidden until there is something to read.'
    );
    s.note(
      "Matches can still say 3 new: a match you made yourself, or the list built when you accepted an invite, doesn't notify you (MATCH-1, NOTIF-2)."
    );
    s.note('Privacy: nothing to show, so nothing to check.');
  });
  B.frame('Notifications · M · NOTIF-3 NOTIF-5', 'phone', (s) => {
    notificationsM(s);
    s.note(
      'A full screen from the bell on Home and Matches. Mark all as read sits in the header; the entries are larger, for a finger.'
    );
    s.note(
      'Read on one device means read on all of them: the phone, the desktop app and the web share the dots (NOTIF-4).'
    );
    s.note('Privacy: as on desktop and web (P2, P3).');
  });
  B.frame('Notifications · empty · M · NOTIF-5', 'phone', (s) => {
    notificationsM(s, { empty: true });
    s.note('The same words as on desktop and web.');
    s.note('Privacy: nothing to show, so nothing to check.');
  });

  // Where they arrive ---------------------------------------------------------------------------------------
  B.heading(
    'Where they arrive',
    'Desktop: system notifications while the app runs. Web: in the page while a tab is open. Phone: push, even when the app is closed (NOTIF-4).'
  );
  B.frame(
    'System notification · D · NOTIF-1 NOTIF-4',
    { w: 1280, h: 800 },
    (s) => {
      d.rect(s.x, s.y, s.w, 28, { fill: C.fill, stroke: C.line });
      d.text(s.x + 16, s.y + 6, 'Another app is in front', {
        size: 13,
        color: C.muted,
      });
      systemCard(d, s.x + s.w - 376, s.y + 40, 360, {
        title: 'New match with Sam',
        text: 'Dune: Part Two',
        when: 'now',
        poster: true,
      });
      s.note(
        "macOS shows it at the top right, Windows at the bottom right; the app doesn't draw it, the system does. It appears while the app runs, even minimized."
      );
      s.note(
        'Clicking it brings Movie Mates to the front, on the screen it was on, and opens the shared list with Dune: Part Two highlighted (NOTIF-1).'
      );
      s.note(
        'Privacy: it names only the person and the matched title, never when Sam liked it (P2). macOS and Windows can hold notifications back while the screen is shared.'
      );
    }
  );
  B.frame(
    'In-app message · W · NOTIF-1 NOTIF-4',
    'desktop',
    (s) => {
      const a = desktopApp(s, { active: 'Home', badges: { Notifications: 3 } });
      const top = homeHeader(d, a);
      ui.grid(d, top.x, top.y, top.w, { n: 12, maxY: a.bottom - 8, hover: -1 });
      ui.message(
        d,
        a.x + a.w / 2,
        a.bottom - 80,
        'New match with Sam: Lady Bird',
        {
          icon: 'matches',
          action: 'Open',
        }
      );
      s.note(
        "The web has no browser push in the first version. While a tab is open, a match shows as a message at the bottom for 6 seconds, and the bell's number goes up."
      );
      s.note(
        'Open goes to the shared list with the title highlighted. Screen readers hear the message once, politely, without moving focus. The same entry stays in the list, so nothing is lost when the message goes.'
      );
      s.note('Privacy: the same words as the system notification (P2).');
    },
    { web: true }
  );
  B.frame(
    'Push · lock screen · M · NOTIF-1 NOTIF-2 NOTIF-3 NOTIF-4',
    'phone',
    (s) => {
      d.text(s.x + s.w / 2, s.top + 20, 'Tuesday, November 18', {
        size: 17,
        align: 'center',
        color: C.text,
      });
      d.text(s.x + s.w / 2, s.top + 44, '9:41', { size: 72, align: 'center' });
      let y = s.top + 190;
      y +=
        systemCard(d, s.x + 12, y, s.w - 24, {
          title: '3 new matches with Sam',
          text: 'Dune: Part Two, Past Lives and 1 more',
          when: '12m ago',
          poster: true,
        }) + 10;
      systemCard(d, s.x + 12, y, s.w - 24, {
        title: 'Jo accepted your invite',
        text: 'You have 5 matches already.',
        when: '2h ago',
      });
      ui.homeIndicator(d, s.x, s.bottom, s.w);
      s.note(
        'Push arrives even when the app is closed. Matches with the same person within 10 minutes are one push (NOTIF-3); a new connection or a rebuilt list is always one.'
      );
      s.note(
        'Tapping one opens the app on that shared list, with the title highlighted; for an invite, on the new list (NOTIF-1, NOTIF-2).'
      );
      s.note(
        "A muted connection's matches send no push (CONN-2), and Settings → Notifications can turn off each kind (SET-3)."
      );
      s.note(
        'Privacy: a lock screen is seen by others, so the push names only the person and the titles, never a count of Likes (P1). The system can hide the text until the phone is unlocked.'
      );
    }
  );
  B.frame('Notification permission · M · NOTIF-4', 'phone', (s) => {
    const a = phoneApp(s, { active: 'Matches' });
    d.text(a.x + 16, a.y + 56, 'Matches', { size: 30 });
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const sh = 440;
    const c = ui.sheet(d, s.x, s.bottom - sh, s.w, sh);
    const cx = s.x + s.w / 2;
    d.circle(cx, c + 36, 72, { stroke: C.line });
    ui.icon(d, 'bell', cx, c + 36, 28);
    d.text(cx, c + 92, 'Know when you have a new match', {
      size: 20,
      align: 'center',
    });
    d.text(
      cx,
      c + 124,
      wrap(
        "We'll tell you when you and someone you're connected with like the same title, and when an invite is accepted. Nothing else.",
        15,
        s.w - 64
      ),
      { size: 15, align: 'center', color: C.text }
    );
    ui.button(d, s.x + 16, s.bottom - 34 - 112, 'Turn on notifications', {
      variant: 'primary',
      size: 'lg',
      w: s.w - 32,
    });
    ui.button(d, s.x + 16, s.bottom - 34 - 56, 'Not now', {
      variant: 'ghost',
      size: 'lg',
      w: s.w - 32,
    });
    ui.homeIndicator(d, s.x, s.bottom, s.w);
    s.note(
      "Asked once, right after your first invite is sent or accepted, never on first launch. Turn on notifications shows the system's own question next."
    );
    s.note(
      'Not now, or no to the system, turns off push only: the bell and the list still work. Settings → Notifications can turn it on later (SET-3).'
    );
    s.note(
      'Privacy: the line says exactly what we send, so saying yes is an informed choice.'
    );
  });
  B.frame(
    'Shared match list · from a notification · D W · NOTIF-1',
    'desktop',
    (s) => {
      sharedListDW(s, { highlight: 0 });
      s.note(
        'Opened from a notification: the shared list, scrolled to the title, with a ring around it for a few seconds. With reduced motion the ring stays until you move on (A11Y-8).'
      );
      s.note(
        'The phone opens the same list with the same ring. The bell says 2 because opening this notification marked its own entry read.'
      );
      s.note(
        'If the title is already in Watched, or filters hide it, the list opens with the filters cleared and the title in view. If it left the list (one of you unliked it), the list opens without a ring and says nothing more (P1).'
      );
      s.note('Privacy: as on the shared list (P1, P2).');
    }
  );
}
