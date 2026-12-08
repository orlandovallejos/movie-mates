// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// profile-and-settings.excalidraw (#160), part 2: deleting your account (AUTH-14), downloading your data
// (AUTH-15), and every confirmation in the app side by side, with the rules they share. profile.js calls
// drawAccount after the settings frames.
import { C, measure, wrap } from './lib';
import * as ui from './ui';
import { desktopApp, pageTitle, phoneApp } from './frames';
import { codeField } from './auth';
import { accountDW, accountM } from './settings';

const EMAIL = 'alex@example.com';

/** What deleting the account deletes, in the words of AUTH-14. */
const LOST = [
  'Your 128 Likes',
  'Your 4 lists',
  'Your connections with Sam and Jo, and the lists of matches you share',
  'Your profile and settings',
];

/**
 * Draws a column of lines, each with a dot in front, wrapped to the width.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {string[]} lines - The lines.
 * @param {number} size - The font size.
 * @returns {number} The height they take.
 * @example
 * bullets(d, 288, 200, 560, ['Your 128 Likes', 'Your 4 lists'], 15);
 * // → 53.5
 */
function bullets(d, x, y, w, lines, size) {
  let yy = y;
  for (const line of lines) {
    d.circle(x + 6, yy + size * 0.65, 5, { fill: C.text, stroke: C.text });
    const t = d.text(x + 20, yy, line, { size, color: C.text, wrap: w - 20 });
    yy += t.height + 8;
  }
  return yy - y;
}

/**
 * Draws the box that offers Download my data before deleting (AUTH-14, AUTH-15): a question, a gray line,
 * and the button, beside them or under them on the phone.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} [o] - `phone` (the button under the text, full width).
 * @returns {number} Its height.
 * @example
 * downloadFirst(d, 288, 400, 560);
 * // → 88
 */
function downloadFirst(d, x, y, w, o = {}) {
  const bw = o.phone ? w - 32 : measure('Download my data', 14).w + 32;
  const tw = o.phone ? w - 40 : w - bw - 56;
  const sub = 'A file with your profile, Likes, lists and matches';
  const subH = measure(wrap(sub, 13, tw), 13).h;
  const h = o.phone ? 20 + 20 + subH + 16 + 36 + 16 : 88;
  d.group(() => {
    d.rect(x, y, w, h, { r: 10, rough: 1, fill: C.fill, stroke: C.line });
    d.text(x + 20, y + 18, 'Want a copy first?', { size: 15 });
    d.text(x + 20, y + 42, sub, { size: 13, color: C.muted, wrap: tw });
    if (o.phone)
      ui.button(d, x + 16, y + h - 52, 'Download my data', { w: bw });
    else ui.button(d, x + w - bw - 20, y + (h - 36) / 2, 'Download my data');
  });
  return h;
}

/**
 * Draws the Delete account screen's content on desktop and web: what is lost, Download my data first, and
 * either Send code or the code with the Delete account button (AUTH-14).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge (of the title).
 * @param {number} w - The width.
 * @param {object} [o] - `code` (the code was sent and typed in).
 * @returns {void}
 * @example
 * deleteDW(d, 288, 112, 560, { code: true });
 * // draws the page with the code typed in, Send a new code waiting, and Delete account
 */
function deleteDW(d, x, y, w, o = {}) {
  let yy = pageTitle(d, x, y, 'Delete your account');
  d.text(x, yy, "This deletes, for good, and can't be undone:", { size: 15 });
  yy += 32;
  yy += bullets(d, x, yy, w, LOST, 15) + 16;
  yy += downloadFirst(d, x, yy, w) + 32;
  if (o.code) {
    yy += codeField(d, x, yy, w, { value: '482931' }) + 10;
    d.text(x, yy, `Sent to ${EMAIL}. It works once, for 15 minutes.`, {
      size: 13,
      color: C.muted,
    });
    yy += 28;
    // As on sign-in (AUTH-3): ready 30 seconds after the code was sent
    ui.button(d, x, yy, 'Send a new code in 0:24', {
      variant: 'ghost',
      size: 'sm',
      disabled: true,
    });
    yy += 52;
  } else {
    d.text(
      x,
      yy,
      `To make sure it's you, we'll send a 6-digit code to ${EMAIL}.`,
      { size: 14, color: C.text, wrap: w }
    );
    yy += 44;
  }
  const action = o.code ? 'Delete account' : 'Send code';
  const aw = measure(action, 14).w + (o.code ? 54 : 32);
  ui.button(d, x + w - aw, yy, action, {
    w: aw,
    variant: o.code ? 'destructive' : 'primary',
    icon: o.code ? 'trash' : undefined,
  });
  // Before the code, Cancel has the focus; with the code typed, the focus is in the field
  ui.button(d, x + w - aw - 10 - 90, yy, 'Cancel', {
    w: 90,
    focused: !o.code,
  });
}

/**
 * Draws a confirmation dialog on desktop and web: the question, what is lost, Cancel with the focus, and
 * the destructive button marked by its word and icon (LIST-7, CONN-3).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {string} title - The question.
 * @param {string} body - What will be lost, and what stays.
 * @param {string} action - The destructive button's word.
 * @returns {number} Its height.
 * @example
 * const [, title, body, action] = CONFIRMS[1];
 * confirmDW(d, 48, 120, 320, title, body, action);
 * // → 213.5 (two lines of title, three of text)
 */
function confirmDW(d, x, y, w, title, body, action) {
  // ui.dialog wraps the title to leave room for a close button, so measure it the same way
  const tH = measure(wrap(title, 18, w - 80), 18).h;
  const bH = measure(wrap(body, 14, w - 48), 14).h;
  const h = 22 + tH + 14 + bH + 24 + 36 + 20;
  ui.dialog(d, x, y, w, h, { title, titleSize: 18, close: false });
  d.text(x + 24, y + 22 + tH + 14, body, {
    size: 14,
    color: C.text,
    wrap: w - 48,
  });
  const aw = measure(action, 14).w + 54;
  const by = y + h - 56;
  ui.button(d, x + w - 24 - aw, by, action, {
    variant: 'destructive',
    icon: 'trash',
    w: aw,
  });
  ui.button(d, x + w - 24 - aw - 10 - 80, by, 'Cancel', {
    w: 80,
    focused: true,
  });
  return h;
}

/**
 * Draws the phone's system alert: the question and the text centered, then Cancel and the destructive
 * button side by side (LIST-7, CONN-3).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} cx - The center, across.
 * @param {number} y - The top edge.
 * @param {string} title - The question.
 * @param {string} body - What will be lost, and what stays.
 * @param {string} action - The destructive button's word.
 * @returns {number} Its height.
 * @example
 * const [, title, body, action] = CONFIRMS[1];
 * confirmM(d, 208, 400, title, body, action);
 * // → 187.25
 */
function confirmM(d, cx, y, title, body, action) {
  const w = 270;
  const x = cx - w / 2;
  const tH = measure(wrap(title, 17, w - 32), 17).h;
  const bH = measure(wrap(body, 13, w - 32), 13).h;
  const h = 20 + tH + 8 + bH + 20 + 48;
  d.group(() => {
    d.rect(x, y, w, h, {
      r: 14,
      rough: 1,
      fill: C.white,
      stroke: C.ink,
      sw: 1.5,
    });
    d.text(cx, y + 20, title, { size: 17, align: 'center', wrap: w - 32 });
    d.text(cx, y + 28 + tH, body, {
      size: 13,
      align: 'center',
      color: C.text,
      wrap: w - 32,
    });
    d.line(
      [
        [x, y + h - 48],
        [x + w, y + h - 48],
      ],
      { stroke: C.line }
    );
    d.line(
      [
        [cx, y + h - 48],
        [cx, y + h],
      ],
      { stroke: C.line }
    );
    d.textMid(x + w / 4, y + h - 24, 'Cancel', { size: 16, align: 'center' });
    d.textMid(x + (w * 3) / 4, y + h - 24, action, {
      size: 16,
      align: 'center',
    });
  });
  return h;
}

/**
 * Draws a small gray card for an action that asks no question, or asks it on its own screen, in the
 * overview of confirmations.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {string} title - What happens.
 * @param {string} body - Why.
 * @returns {number} Its height.
 * @example
 * card(d, 1100, 120, 320, 'No question', 'The same on the phone.');
 * // → 93.5
 */
function card(d, x, y, w, title, body) {
  const bH = measure(wrap(body, 14, w - 40), 14).h;
  const h = 20 + 22 + 10 + bH + 24;
  d.group(() => {
    d.rect(x, y, w, h, {
      r: 12,
      rough: 1,
      fill: C.fill,
      stroke: C.line,
      dash: true,
    });
    d.text(x + 20, y + 20, title, { size: 17 });
    d.text(x + 20, y + 52, body, { size: 14, color: C.text, wrap: w - 40 });
  });
  return h;
}

/** The two confirmations in the app, word for word from LIST-7 and CONN-3. */
const CONFIRMS = [
  [
    'Delete a list · LIST-7',
    'Delete "Horror to watch alone"?',
    'The list and its 12 titles will be deleted. Your Likes and your other lists stay as they are.',
    'Delete',
  ],
  [
    'End a connection · CONN-3',
    'End your connection with Sam?',
    'Your shared list (12 matches, 3 watched) is deleted for both of you. Your Likes and your lists stay.',
    'End connection',
  ],
];

/**
 * Draws the frames of part 2: Delete account (AUTH-14), Download my data (AUTH-15), and the overview of
 * every confirmation.
 *
 * @param {import('./frames').Board} B - The board of profile-and-settings.excalidraw.
 * @returns {void}
 * @example
 * drawAccount(B);
 * // adds 6 frames under the heading "Account actions and confirmations"
 */
export default function drawAccount(B) {
  const { d } = B;

  B.heading(
    'Account actions and confirmations',
    "Deleting your account, downloading your data, and every question the app asks before something can't be undone."
  );
  B.frame('Delete account · D W · AUTH-14 AUTH-15', 'desktop', (s) => {
    const a = desktopApp(s, { active: 'Settings' });
    const x = a.x + 64;
    ui.button(d, x - 8, a.y + 16, 'Account', {
      variant: 'ghost',
      icon: 'back',
    });
    deleteDW(d, x, a.y + 64, 560);
    s.note(
      'Delete account… in Settings → Account opens this page, not a small dialog: it lists everything that goes (AUTH-14).'
    );
    s.note(
      'Download my data is offered first (AUTH-15). Until it comes in M11, the box isn’t there.'
    );
    s.note(
      'Send code emails a fresh 6-digit code. If you sign in only with Google, or with Apple on iOS, the button is Continue with Google or Continue with Apple instead: a fresh sign-in does the same job.'
    );
    s.note(
      'Cancel has the focus and goes back to Settings. So does Back, and Escape.'
    );
    s.note(
      'Privacy: the page lists the names of your connections, which only you see. They are never told why the connection ended.'
    );
  });
  B.frame('Delete account · code · D W · AUTH-14', 'desktop', (s) => {
    const a = desktopApp(s, { active: 'Settings' });
    const x = a.x + 64;
    ui.button(d, x - 8, a.y + 16, 'Account', {
      variant: 'ghost',
      icon: 'back',
    });
    deleteDW(d, x, a.y + 64, 560, { code: true });
    s.note(
      'The code is the confirmation: someone at your unlocked laptop can read this page but can’t get the code from your email.'
    );
    s.note(
      'Delete account stays disabled until the 6 digits are in. Pressing Enter in the field doesn’t delete; only the button does.'
    );
    s.note(
      'The code works once, for 15 minutes, like the sign-in code. A wrong or old one says so under the field (AUTH-5), and nothing is deleted. After 3 wrong codes the code stops working and the page asks you to send a new one.'
    );
    s.note(
      'Send a new code is ready 30 seconds after the last one was sent, with a countdown until then, as on sign-in (AUTH-3).'
    );
    s.note(
      'Deleting is immediate. The app signs out on every device and shows the welcome screen with "Your account was deleted." in its notice line, as Welcome · Google cancelled shows (auth.excalidraw).'
    );
    s.note(
      'Privacy: Sam and Jo see the connection end, as if you had ended it, with no mention of a deleted account (CONN-3).'
    );
  });
  B.frame('Delete account · M · AUTH-14 AUTH-15', 'phone', (s) => {
    const a = phoneApp(s, { tabs: false });
    const hh = ui.phoneHeader(d, a.x, a.y, a.w, {
      back: 'Account',
      title: 'Delete account',
    });
    const x = a.x + 16;
    const w = a.w - 32;
    let y = a.y + hh + 12;
    d.text(x, y, "This deletes, for good, and can't be undone:", {
      size: 15,
      wrap: w,
    });
    y += 32;
    y += bullets(d, x, y, w, LOST, 15) + 12;
    y += downloadFirst(d, x, y, w, { phone: true }) + 20;
    y += codeField(d, x, y, w, { value: '482931' }) + 8;
    y += d.text(x, y, `Sent to ${EMAIL}. It works once, for 15 minutes.`, {
      size: 13,
      color: C.muted,
      wrap: w,
    }).height;
    ui.button(d, x - 8, y + 8, 'Send a new code in 0:24', {
      variant: 'ghost',
      size: 'sm',
      disabled: true,
    });
    ui.button(d, x, s.bottom - 34 - 48 - 12 - 48, 'Delete account', {
      variant: 'destructive',
      icon: 'trash',
      size: 'lg',
      w,
    });
    ui.button(d, x, s.bottom - 34 - 48, 'Cancel', {
      variant: 'ghost',
      size: 'lg',
      w,
    });
    s.note(
      'A full screen from Settings → Account, with the same list, the same offer and the same code as on desktop and web. The step before it has Send code.'
    );
    s.note(
      'Delete account is disabled until the 6 digits are in, so the screen opens with nothing that can delete. Cancel and Back leave without deleting.'
    );
    s.note(
      'Delete account sits above Cancel, as stacked full-width buttons go on iOS and Android: the action first, the way out under it, nearest the thumb.'
    );
    s.note(
      'Send a new code, wrong codes and the 15 minutes work as on desktop and web.'
    );
    s.note(
      'Required by Apple and Google: deleting must be possible inside the app (AUTH-14).'
    );
    s.note('Privacy: as on desktop and web.');
  });
  B.frame('Download my data · D W · AUTH-15', 'desktop', (s) => {
    const { app: a } = accountDW(s);
    ui.message(
      d,
      a.x + a.w / 2,
      s.bottom - 76,
      "It's taking a while, so we'll email you a link. It works for 24 hours."
    );
    s.note(
      'Download prepares one JSON file. If it takes a few seconds, the button says Preparing… and then desktop shows the save dialog and the web downloads the file.'
    );
    s.note(
      'If it takes longer, this message says so and the email has a link that works for 24 hours (AUTH-15). The button is ready again at once.'
    );
    s.note('Download my data comes in M11. Until then the row isn’t there.');
    s.note(
      'Privacy: the file holds nothing about a connection beyond their name and the matches you share.'
    );
  });
  B.frame('Download my data · M · AUTH-15', 'phone', (s) => {
    accountM(s);
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 48 });
    const sh = 300;
    let y = ui.sheet(d, s.x, s.bottom - sh, s.w, sh, {
      title: 'movie-mates-data.json',
    });
    d.text(s.x + 20, y - 8, 'JSON file · 84 KB', { size: 13, color: C.muted });
    y += 24;
    ['Mail', 'Messages', 'Notes', 'More'].forEach((label, i) => {
      const cx = s.x + 52 + i * 92;
      d.circle(cx, y + 26, 52, { fill: C.fill, stroke: C.line });
      d.text(cx, y + 60, label, { size: 12, align: 'center', color: C.text });
    });
    y += 96;
    ui.menu(d, s.x + 16, y, s.w - 32, ['Save to Files', 'Copy'], {
      rowH: 44,
      size: 16,
    });
    s.note(
      'On the phone the file opens the system share sheet: save it to Files, or send it somewhere (AUTH-15). The sheet is the system’s, not ours.'
    );
    s.note(
      'Taking longer works as on desktop and web: a message, and a link by email.'
    );
    s.note('Privacy: as on desktop and web.');
  });

  B.row();
  const COL = 320;
  const GAP = 32;
  B.frame(
    'Confirmations · D W M · LIST-7 CONN-3 AUTH-14 AUTH-13',
    { w: 4 * COL + 3 * GAP + 64, h: 640 },
    (s) => {
      const x0 = s.x + 32;
      const rowDW = s.y + 64;
      const rowM = s.y + 380;
      d.text(x0, s.y + 24, 'Desktop and web', { size: 15, color: C.muted });
      d.text(x0, rowM - 40, 'Phone', { size: 15, color: C.muted });
      CONFIRMS.forEach(([label, title, body, action], i) => {
        const x = x0 + i * (COL + GAP);
        d.text(x, rowDW - 4, label, { size: 13, color: C.muted });
        confirmDW(d, x, rowDW + 20, COL, title, body, action);
        confirmM(d, x + COL / 2, rowM, title, body, action);
      });
      const x3 = x0 + 2 * (COL + GAP);
      const x4 = x0 + 3 * (COL + GAP);
      d.text(x3, rowDW - 4, 'Delete your account · AUTH-14', {
        size: 13,
        color: C.muted,
      });
      card(
        d,
        x3,
        rowDW + 20,
        COL,
        'Its own screen, with a code',
        'Not a dialog: a page that lists what goes, offers your data first, and asks for a code from your email.'
      );
      card(
        d,
        x3,
        rowM,
        COL,
        'The same full screen',
        'With the same list, the same offer and the same code.'
      );
      d.text(x4, rowDW - 4, 'Sign out · AUTH-13', {
        size: 13,
        color: C.muted,
      });
      card(
        d,
        x4,
        rowDW + 20,
        COL,
        'No question',
        'It signs out at once. Signing back in takes a minute, so a question would protect nothing.'
      );
      card(d, x4, rowM, COL, 'No question', 'The same on the phone.');
      s.note(
        "Ask only before what can't be undone. Removing a Like, removing a title from a list and revoking an invite act at once and offer Undo instead."
      );
      s.note(
        'The title is a question that names the thing. The text says what is lost and what stays. The button repeats the verb (Delete, End connection), never OK or Yes.'
      );
      s.note(
        'Cancel comes first and has the focus, so Enter can’t destroy anything. Escape and a click outside also cancel. The destructive button is marked by its word and icon, never by color alone (A11Y-9).'
      );
      s.note(
        'The cost sets the friction: a list is one question; a connection, deleted for both of you, is one question that says so; your account is its own screen and a code.'
      );
      s.note(
        'A code, not "type DELETE": typing a word proves attention, not who you are. The code also stops someone at your unlocked laptop.'
      );
      s.note(
        "On the phone the question is the system's own alert, with the same words; the platform marks the destructive button its way."
      );
      s.note(
        'Privacy: a question names only the thing it is about. Ending a connection tells Sam only that it ended, never why (CONN-3).'
      );
    },
    { bare: true }
  );
}
