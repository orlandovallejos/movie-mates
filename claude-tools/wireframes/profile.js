// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// profile-and-settings.excalidraw (#160), part 1: your profile, editing it, and every settings group, on
// desktop and web and on the phone. The account actions (delete your account, download your data) and the
// confirmation dialogs come in part 2.
import { C, Doc, measure, wrap } from './lib';
import * as ui from './ui';
import { Board, desktopApp, pageTitle, phoneApp } from './frames';

/** The settings groups, in the order SET-1 gives them. Desktop app (SET-12) comes later. */
const GROUPS = ['Account', 'Notifications', 'Content', 'Appearance', 'About'];

/** Alex's own lists, as on Likes and lists (LIST-10 puts Watch later and Binge-watch first). */
const LISTS = [
  ['Watch later', 12],
  ['Binge-watch', 5],
  ['Date night', 8],
  ['Scary October', 3],
];

/** The genres Alex picked in onboarding (ONBOARD-2), and the rest of the chips. */
const GENRES = [
  ['Comedy', true],
  ['Drama', true],
  ['Sci-Fi and Fantasy', true],
  ['Action and Adventure', false],
  ['Crime', false],
  ['Documentary', false],
  ['Family and Kids', false],
  ['Horror', false],
  ['Mystery and Thriller', false],
  ['Romance', false],
];

/**
 * Draws a switch: a pill with its knob on the right when on.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} cy - The center, down.
 * @param {boolean} on - Whether it's on.
 * @param {object} [o] - `phone` (the larger iOS size), `disabled` (dashed).
 * @returns {number} Its width: 40, or 51 on the phone.
 * @example
 * toggle(d, 900, 200, true);
 * // → 40
 */
function toggle(d, x, cy, on, o = {}) {
  const w = o.phone ? 51 : 40;
  const h = o.phone ? 31 : 22;
  d.group(() => {
    d.rect(x, cy - h / 2, w, h, {
      r: h / 2,
      fill: on ? C.ink : C.white,
      stroke: on ? C.ink : C.line,
      dash: o.disabled,
    });
    const k = h - 6;
    d.circle(on ? x + w - 3 - k / 2 : x + 3 + k / 2, cy, k, {
      fill: on ? C.white : C.line,
      stroke: on ? C.white : C.line,
    });
  });
  return w;
}

/**
 * Marks a destructive row with a thick line under its label. The word carries the meaning, so color is
 * never the only cue (A11Y-9).
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The label's left edge.
 * @param {number} y - The label's top edge.
 * @param {string} label - The label.
 * @param {number} size - Its font size.
 * @returns {void}
 * @example
 * underline(d, 520, 600, 'Delete account', 15);
 * // adds a line under "Delete account"
 */
function underline(d, x, y, label, size) {
  d.line(
    [
      [x, y + size * 1.25 + 1],
      [x + measure(label, size).w, y + size * 1.25 + 1],
    ],
    { stroke: C.ink, sw: 1.5 }
  );
}

/**
 * Draws one row of a settings group: the label, a gray line under it, and what sits on the right (a
 * switch, a value, a chevron or a button). A thin line separates it from the next row.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {string} label - The setting's name.
 * @param {object} [o] - `sub` (a gray line under it, wrapped), `toggle` (true or false), `disabled` (the
 *   switch dashed), `value` (gray text on the right), `chevron`, `button` (its label), `buttonVariant` and
 *   `buttonIcon`,
 *   `link` (an arrow out, for a page in the browser), `destructive` (the label as a destructive action),
 *   `phone` (larger type, taller rows), `last` (no line under it).
 * @returns {number} Its height.
 * @example
 * settingRow(d, 520, 200, 600, 'New matches', { toggle: true });
 * // → 52
 * settingRow(d, 520, 200, 600, 'Email', { sub: 'alex@example.com' });
 * // → 63
 */
function settingRow(d, x, y, w, label, o = {}) {
  const size = o.phone ? 17 : 15;
  const subSize = o.phone ? 14 : 13;
  const rightW = (() => {
    if (o.toggle !== undefined) return 64;
    if (o.button) return measure(o.button, 14).w + (o.buttonIcon ? 78 : 56);
    if (o.value) return measure(o.value, size).w + (o.chevron ? 40 : 16);
    return o.chevron || o.link ? 32 : 0;
  })();
  const sub = o.sub ? wrap(o.sub, subSize, w - rightW - 8) : '';
  const textH = size * 1.25 + (sub ? 4 + measure(sub, subSize).h : 0);
  const h = Math.max(52, textH + 24);
  const cy = y + h / 2;
  d.group(() => {
    const ty = cy - textH / 2;
    d.text(x, ty, label, {
      size,
      color: C.ink,
    });
    if (o.destructive) underline(d, x, ty, label, size);
    if (sub)
      d.text(x, ty + size * 1.25 + 4, sub, { size: subSize, color: C.muted });
    let rx = x + w;
    if (o.toggle !== undefined) {
      toggle(d, rx - (o.phone ? 51 : 40), cy, o.toggle, {
        phone: o.phone,
        disabled: o.disabled,
      });
    } else if (o.button) {
      const bw = measure(o.button, 14).w + (o.buttonIcon ? 54 : 32);
      ui.button(d, rx - bw, cy - 14, o.button, {
        size: 'sm',
        w: bw,
        variant: o.buttonVariant,
        icon: o.buttonIcon,
      });
    } else {
      if (o.chevron || o.link) {
        ui.icon(d, o.link ? 'external' : 'forward', rx - 8, cy, 16, {
          color: C.muted,
        });
        rx -= 24;
      }
      if (o.value)
        d.textMid(rx, cy, o.value, { size, color: C.muted, align: 'right' });
    }
    if (!o.last)
      d.line(
        [
          [x, y + h],
          [x + w, y + h],
        ],
        { stroke: C.faint }
      );
  });
  return h;
}

/**
 * Draws a group's small heading, in gray, above its rows.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {string} text - The heading.
 * @param {object} [o] - `phone` (larger type).
 * @returns {number} The height it takes, with the gap under it.
 * @example
 * section(d, 520, 200, 'What');
 * // → 28
 */
function section(d, x, y, text, o = {}) {
  d.text(x, y, text.toUpperCase(), {
    size: o.phone ? 13 : 12,
    color: C.muted,
  });
  return o.phone ? 30 : 28;
}

/**
 * Starts a settings screen on desktop and web: the sidebar with Settings picked, the title, the list of
 * groups on the left and the picked group's title on the right.
 *
 * @param {object} s - The desktop screen, from `Board.frame`.
 * @param {string} group - The picked group, one of GROUPS.
 * @param {object} [o] - `groups` (the groups to list; all of GROUPS by default), `beforeAccounts` (M5 and
 *   M6: the sidebar has no Matches, Connections, bell or Alex).
 * @returns {{ x: number, y: number, w: number }} Where the group's rows start, and their width.
 * @example
 * // in a desktop frame at (16, 16)
 * settingsDW(s, 'Account');
 * // → { x: 536, y: 161, w: 560 }
 */
function settingsDW(s, group, o = {}) {
  const { d } = s;
  const a = desktopApp(s, {
    active: 'Settings',
    account: o.beforeAccounts ? false : undefined,
  });
  const x = a.x + 32;
  const top = pageTitle(d, x, a.y + 16, 'Settings');
  const groups = o.groups ?? GROUPS;
  groups.forEach((g, i) => {
    const gy = top + i * 40;
    d.group(() => {
      if (g === group)
        d.rect(x - 8, gy, 200, 36, { r: 8, fill: C.mid, stroke: C.mid });
      d.textMid(x + 4, gy + 18, g, { size: 15 });
    });
  });
  const px = x + 248;
  d.text(px, top, group, { size: 22 });
  return { x: px, y: top + 48, w: 560 };
}

/**
 * Starts a settings screen on the phone: a group's own screen, with Back to Settings and its title.
 *
 * @param {object} s - The phone screen, from `Board.frame`.
 * @param {string} title - The group's name.
 * @returns {{ x: number, y: number, w: number }} Where the rows start, and their width.
 * @example
 * // in a phone frame at (16, 16)
 * settingsM(s, 'Account');
 * // → { x: 32, y: 130, w: 358 }
 */
function settingsM(s, title) {
  const { d } = s;
  const a = phoneApp(s, { active: 'Profile' });
  const hh = ui.phoneHeader(d, a.x, a.y, a.w, { back: 'Settings', title });
  return { x: a.x + 16, y: a.y + hh + 16, w: a.w - 32 };
}

/**
 * Draws a count that opens its screen, as on the profile: the number large, its name under it.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {string} n - The number.
 * @param {string} label - What it counts.
 * @param {object} [o] - `phone` (smaller).
 * @returns {number} Its height.
 * @example
 * count(d, 288, 300, 160, '128', 'Likes');
 * // → 76
 */
function count(d, x, y, w, n, label, o = {}) {
  const h = o.phone ? 68 : 76;
  d.group(() => {
    d.rect(x, y, w, h, { r: 10, rough: 1, fill: C.white, stroke: C.line });
    d.text(x + 16, y + 12, n, { size: o.phone ? 22 : 26 });
    d.text(x + 16, y + h - 26, label, { size: 13, color: C.text });
  });
  return h;
}

/**
 * Draws the top of the profile: the photo, the name and email, and Edit profile.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} [o] - `phone` (Edit profile under the name, full width).
 * @returns {number} The y under it.
 * @example
 * profileHeader(d, 288, 68, 976);
 * // → 156
 */
function profileHeader(d, x, y, w, o = {}) {
  const size = o.phone ? 72 : 88;
  ui.avatar(d, x + size / 2, y + size / 2, size, 'A');
  const tx = x + size + 20;
  d.text(tx, y + (o.phone ? 8 : 12), 'Alex Rivera', {
    size: o.phone ? 24 : 30,
  });
  d.text(tx, y + (o.phone ? 42 : 54), 'alex@example.com', {
    size: o.phone ? 14 : 15,
    color: C.muted,
  });
  if (o.phone) {
    ui.button(d, x, y + size + 16, 'Edit profile', { w, size: 'md' });
    return y + size + 16 + 36;
  }
  const bw = measure('Edit profile', 14).w + 72;
  ui.button(d, x + w - bw, y + 26, 'Edit profile', {
    icon: 'person',
    w: bw,
  });
  return y + size;
}

/**
 * Draws the profile on desktop and web, or the phone: the header, the privacy cue, the country, the
 * counts and your lists.
 *
 * @param {object} s - The screen, from `Board.frame`.
 * @param {object} [o] - `phone`.
 * @returns {void}
 * @example
 * profile(s);
 */
function profile(s, o = {}) {
  const { d } = s;
  const phone = !!o.phone;
  const a = phone
    ? phoneApp(s, { active: 'Profile' })
    : desktopApp(s, { active: 'Alex' });
  let x;
  let y;
  let w;
  if (phone) {
    const hh = ui.phoneHeader(d, a.x, a.y, a.w, {
      title: 'Profile',
      large: true,
      right: ['gear', 'bell'],
    });
    x = a.x + 16;
    w = a.w - 32;
    y = a.y + hh + 4;
  } else {
    x = a.x + 32;
    w = a.w - 64;
    y = a.y + 24;
  }
  y = profileHeader(d, x, y, w, { phone }) + 16;
  ui.privateCue(d, x, y, 'Only you see this page');
  y += 36;
  const cw = measure('Country', 15).w;
  d.text(x, y, 'Country', { size: 15, color: C.muted });
  d.text(x + cw + 12, y, 'United States', { size: 15 });
  d.text(x + cw + 12 + measure('United States', 15).w + 16, y, 'Change', {
    size: 15,
  });
  d.line(
    [
      [x + cw + 28 + measure('United States', 15).w, y + 20],
      [
        x + cw + 28 + measure('United States', 15).w + measure('Change', 15).w,
        y + 20,
      ],
    ],
    { stroke: C.ink }
  );
  y += 40;
  const counts = [
    ['128', 'Likes'],
    ['4', 'Your lists'],
    ['3', 'Connections'],
    ['41', 'Matches'],
  ];
  const cols = phone ? 2 : 4;
  const gap = 12;
  const cwid = (w - gap * (cols - 1)) / cols;
  let ch = 0;
  counts.forEach(([n, label], i) => {
    ch = count(
      d,
      x + (i % cols) * (cwid + gap),
      y + Math.floor(i / cols) * ((phone ? 68 : 76) + gap),
      cwid,
      n,
      label,
      { phone }
    );
  });
  y += Math.ceil(counts.length / cols) * (ch + gap) + 16;
  d.text(x, y, 'Your lists', { size: 20 });
  const nw = measure('New list', 14).w + 60;
  ui.button(d, x + w - nw, y - 4, 'New list', {
    icon: 'plus',
    size: 'sm',
    w: nw,
    variant: 'ghost',
  });
  y += 40;
  LISTS.forEach(([name, n], i) => {
    if (y + 48 > a.bottom - 4) return;
    y += settingRow(d, x, y, w, name, {
      value: `${n} titles`,
      chevron: true,
      phone,
      last: i === LISTS.length - 1,
    });
  });
}

/**
 * Draws Edit profile's content: the photo with Change photo and Remove photo, the name field, and the
 * preview of what your connections see.
 *
 * @param {import('./lib').Doc} d - The drawing.
 * @param {number} x - The left edge.
 * @param {number} y - The top edge.
 * @param {number} w - The width.
 * @param {object} [o] - `error` (the failed upload's message).
 * @returns {number} The y under it.
 * @example
 * editProfile(d, 452, 196, 376);
 * // → 521 (557 with the error)
 */
function editProfile(d, x, y, w, o = {}) {
  let yy = y;
  ui.avatar(d, x + 40, yy + 40, 80, 'A');
  ui.button(d, x + 104, yy + 4, 'Change photo', { icon: 'camera', size: 'sm' });
  ui.button(d, x + 104, yy + 44, 'Remove photo', {
    variant: 'ghost',
    size: 'sm',
  });
  yy += 96;
  if (o.error) {
    // said in the dialog, under the photo it's about, not as a message that goes away
    ui.icon(d, 'alert', x + 8, yy + 10, 16);
    d.text(x + 24, yy, "Couldn't upload your photo.", { size: 14 });
    const tx = x + 24 + measure("Couldn't upload your photo.", 14).w + 10;
    d.text(tx, yy, 'Try again', { size: 14 });
    d.line(
      [
        [tx, yy + 19],
        [tx + measure('Try again', 14).w, yy + 19],
      ],
      { stroke: C.ink }
    );
    yy += 36;
  }
  yy +=
    ui.field(d, x, yy, w, {
      label: 'Name',
      value: 'Alex Rivera',
      counter: '11/40',
    }) + 20;
  d.text(
    x,
    yy,
    wrap(
      'Your connections see only your name and photo, and the matches you share.',
      14,
      w
    ),
    {
      size: 14,
      color: C.text,
    }
  );
  yy +=
    measure(
      wrap(
        'Your connections see only your name and photo, and the matches you share.',
        14,
        w
      ),
      14
    ).h + 12;
  // the preview: Alex as Sam sees Alex on Connections
  d.group(() => {
    d.rect(x, yy, w, 72, {
      r: 10,
      rough: 1,
      fill: C.fill,
      stroke: C.line,
      dash: true,
    });
    ui.avatar(d, x + 36, yy + 36, 44, 'A');
    d.text(x + 68, yy + 16, 'Alex Rivera', { size: 15 });
    d.text(x + 68, yy + 40, 'Connected since March · 12 matches', {
      size: 13,
      color: C.muted,
    });
  });
  d.text(x, yy + 80, 'How Sam sees you', { size: 12, color: C.muted });
  return yy + 100;
}

/**
 * Builds profile-and-settings.excalidraw: your profile and every settings group (#160).
 *
 * @returns {import('./lib').Doc} The drawing.
 * @example
 * buildProfile().elements.filter((e) => e.type === 'frame').length;
 * // → 17
 */
export default function buildProfile() {
  const d = new Doc('profile');
  const B = new Board(d);

  // Profile -----------------------------------------------------------------------------------------------
  B.heading(
    'Your profile',
    'A page only you see: who you are, the counts, and your lists. Opens from your name in the sidebar, or the Profile tab.'
  );
  B.frame('Profile · D W · PROFILE-1', 'desktop', (s) => {
    profile(s);
    s.note(
      'Opens from your photo and name at the bottom of the sidebar; Settings is just under it. The photo, name and email at the top, with Edit profile (PROFILE-1).'
    );
    s.note(
      'Country is the same setting as Region in Settings → Content (SET-4). Change opens that setting.'
    );
    s.note(
      'Each count opens its screen: Likes, Your lists, Connections, Matches (all shared lists together).'
    );
    s.note(
      'Your lists: each of your own lists with its number of titles, Watch later and Binge-watch first (LIST-10). New list as on Your lists.'
    );
    s.note(
      'Privacy: only you can open this page, and the counts are never shown to anyone else (P4). The lock line says so.'
    );
  });
  B.frame('Profile · M · PROFILE-1', 'phone', (s) => {
    profile(s, { phone: true });
    s.note(
      'The Profile tab. The gear opens Settings, the bell the notifications, as on every tab (navigation.md).'
    );
    s.note(
      'Edit profile is a full-width button under the name. The counts sit two by two.'
    );
    s.note('Privacy: as on desktop and web (P4).');
  });
  B.frame(
    'Edit profile · D W · PROFILE-2 PROFILE-3 PROFILE-4',
    'desktop',
    (s) => {
      profile(s);
      s.flush();
      ui.scrim(d, s.x, s.y, s.w, s.h, { r: 10 });
      const dw = 440;
      const dl = ui.dialog(d, s.x + (s.w - dw) / 2, s.y + 92, dw, 480, {
        title: 'Edit profile',
      });
      editProfile(d, dl.x + 32, dl.body, dw - 64);
      ui.button(d, dl.x + dw - 24 - 80, dl.y + dl.h - 60, 'Save', {
        variant: 'primary',
        w: 80,
      });
      ui.button(d, dl.x + dw - 24 - 80 - 10 - 90, dl.y + dl.h - 60, 'Cancel', {
        w: 90,
      });
      s.note(
        'Change photo picks a file, then crops it to a circle. JPEG, PNG or HEIC up to 10 MB, resized to a small square before upload. Remove photo goes back to your initials (PROFILE-3).'
      );
      s.note(
        'The name: 1 to 40 characters, trimmed, any script or emoji. Save is disabled while it is empty. Your connections get the new name within seconds (PROFILE-2).'
      );
      s.note(
        'The preview shows you exactly as a connection sees you on their Connections screen (PROFILE-4).'
      );
      s.note(
        'Privacy: the preview is drawn from what a connection gets from the server, and nothing else: name, photo, since when, and the matches you share (P4).'
      );
    }
  );
  B.frame('Edit profile · M · PROFILE-2 PROFILE-3 PROFILE-4', 'phone', (s) => {
    const a = phoneApp(s, { tabs: false });
    ui.phoneHeader(d, a.x, a.y, a.w, {
      back: 'Cancel',
      title: 'Edit profile',
      right: [{ text: 'Save' }],
    });
    editProfile(d, a.x + 16, a.y + 64, a.w - 32);
    s.note(
      'A full screen, opened from Edit profile. Cancel leaves without saving; Save keeps the name and photo.'
    );
    s.note(
      'Change photo opens the photo library or the camera, then the crop (PROFILE-3).'
    );
    s.note('Privacy: as on desktop and web (P4).');
  });
  B.frame('Edit profile · upload failed · D W · PROFILE-3', 'desktop', (s) => {
    profile(s);
    s.flush();
    ui.scrim(d, s.x, s.y, s.w, s.h, { r: 10 });
    const dw = 440;
    const dl = ui.dialog(d, s.x + (s.w - dw) / 2, s.y + 72, dw, 516, {
      title: 'Edit profile',
    });
    editProfile(d, dl.x + 32, dl.body, dw - 64, { error: true });
    ui.button(d, dl.x + dw - 24 - 80, dl.y + dl.h - 60, 'Save', {
      variant: 'primary',
      w: 80,
    });
    ui.button(d, dl.x + dw - 24 - 80 - 10 - 90, dl.y + dl.h - 60, 'Cancel', {
      w: 90,
    });
    s.note(
      'A failed upload keeps the old photo and says so under it, with Try again (PROFILE-3). The name can still be saved.'
    );
    s.note('Privacy: nothing new here.');
  });

  // Settings ----------------------------------------------------------------------------------------------
  B.heading(
    'Settings',
    'Groups in a side list on desktop and web; one screen per group on the phone. Changes apply at once: there is no Save (SET-1).'
  );
  B.frame('Settings · Account · D W · SET-1 SET-2 AUTH-13', 'desktop', (s) => {
    const c = settingsDW(s, 'Account');
    let { y } = c;
    y += settingRow(d, c.x, y, c.w, 'Email', { sub: 'alex@example.com' });
    y += settingRow(d, c.x, y, c.w, 'Sign-in methods', {
      sub: 'Email link, Google',
    });
    y += settingRow(d, c.x, y, c.w, 'Sign out', {
      sub: 'Removes your data from this device. Other devices stay signed in.',
      button: 'Sign out',
    });
    y += settingRow(d, c.x, y, c.w, 'Download my data', {
      sub: 'A file with your profile, Likes, lists and matches',
      button: 'Download',
    });
    settingRow(d, c.x, y + 24, c.w, 'Delete account', {
      sub: 'Deletes everything, for good',
      button: 'Delete account…',
      buttonVariant: 'destructive',
      buttonIcon: 'trash',
      last: true,
    });
    s.note(
      'Groups in the order of SET-1: Account, Notifications, Content, Appearance, About. Desktop app joins later (SET-12).'
    );
    s.note(
      'Email and sign-in methods are read only (AUTH-10). Changing the email comes later (AUTH-16).'
    );
    s.note(
      'Sign out has no confirmation (AUTH-13): signing back in takes a minute. It is also in the desktop app menu.'
    );
    s.note(
      'Download my data comes in M11 (AUTH-15). Delete account is last, set apart, and opens its own screen (AUTH-14); both are in part 2.'
    );
    s.note('Privacy: no setting here is ever visible to a connection.');
  });
  B.frame('Settings · M · SET-1', 'phone', (s) => {
    const a = phoneApp(s, { active: 'Profile' });
    const hh = ui.phoneHeader(d, a.x, a.y, a.w, {
      back: 'Profile',
      title: 'Settings',
    });
    let y = a.y + hh + 16;
    GROUPS.forEach((g, i) => {
      y += settingRow(d, a.x + 16, y, a.w - 32, g, {
        chevron: true,
        phone: true,
        last: i === GROUPS.length - 1,
      });
    });
    s.note(
      'Opens from the gear on Profile. One list of groups, each opening its own screen (SET-1).'
    );
    s.note('Privacy: no setting is ever visible to a connection.');
  });
  B.frame('Settings · Account · M · SET-2 AUTH-13', 'phone', (s) => {
    const c = settingsM(s, 'Account');
    let { y } = c;
    y += settingRow(d, c.x, y, c.w, 'Email', {
      sub: 'alex@example.com',
      phone: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Sign-in methods', {
      sub: 'Email link, Google',
      phone: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Sign out', { phone: true });
    y += settingRow(d, c.x, y, c.w, 'Download my data', {
      chevron: true,
      phone: true,
      last: true,
    });
    settingRow(d, c.x, y + 32, c.w, 'Delete account', {
      chevron: true,
      phone: true,
      destructive: true,
      last: true,
    });
    s.note(
      'Sign out acts at once, with no confirmation (AUTH-13), then shows the welcome screen.'
    );
    s.note(
      'Delete account is last and set apart. The word says what it does; the danger color comes with the tokens, never as the only cue (A11Y-9).'
    );
    s.note('Privacy: as on desktop and web.');
  });
  B.frame('Settings · Notifications · D W · SET-3', 'desktop', (s) => {
    const c = settingsDW(s, 'Notifications');
    let { y } = c;
    y += section(d, c.x, y, 'What');
    y += settingRow(d, c.x, y, c.w, 'New matches', { toggle: true });
    y += settingRow(d, c.x, y, c.w, 'Accepted invites', {
      toggle: true,
      last: true,
    });
    y += 24;
    y += section(d, c.x, y, 'How, on this computer');
    y += settingRow(d, c.x, y, c.w, 'Desktop notifications', {
      sub: 'Turned off for Movie Mates in System Settings.',
      button: 'Open System Settings',
      last: true,
    });
    y += 24;
    y += section(d, c.x, y, 'Muted connections');
    settingRow(d, c.x, y, c.w, 'Robin', { button: 'Unmute', last: true });
    s.note(
      'What is stored on the account, so it is the same on every device. How is stored on this device (SET-3).'
    );
    s.note(
      'Here the system has notifications turned off for the app: the row says so and links to the system settings, instead of showing a switch that pretends to be on.'
    );
    s.note(
      'On the web the How row is In-app messages, a switch that is on by default: there is no browser push in the first version, so there are no system settings to link to.'
    );
    s.note(
      'Muted connections lists everyone you muted, each with Unmute (CONN-2). Turning everything off keeps the notification list in the app (NOTIF-5).'
    );
    s.note('Privacy: only you know you muted someone (CONN-2).');
  });
  B.frame('Settings · Notifications · M · SET-3', 'phone', (s) => {
    const c = settingsM(s, 'Notifications');
    let { y } = c;
    y += section(d, c.x, y, 'What', { phone: true });
    y += settingRow(d, c.x, y, c.w, 'New matches', {
      toggle: true,
      phone: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Accepted invites', {
      toggle: true,
      phone: true,
      last: true,
    });
    y += 24;
    y += section(d, c.x, y, 'How, on this phone', { phone: true });
    y += settingRow(d, c.x, y, c.w, 'Push notifications', {
      toggle: true,
      phone: true,
      last: true,
    });
    y += 24;
    y += section(d, c.x, y, 'Muted connections', { phone: true });
    settingRow(d, c.x, y, c.w, 'Robin', {
      button: 'Unmute',
      phone: true,
      last: true,
    });
    s.note(
      'Push is on once permission is given (NOTIF-4). Turning it off here stops push on this phone only.'
    );
    s.note('Privacy: only you know you muted someone (CONN-2).');
  });
  B.frame('Settings · Content · D W · SET-4 SET-5 SET-6', 'desktop', (s) => {
    const c = settingsDW(s, 'Content');
    let { y } = c;
    y += settingRow(d, c.x, y, c.w, 'Language for titles and descriptions', {
      value: 'English',
      chevron: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Region', {
      sub: 'For where to watch, release dates and age ratings. It never hides titles.',
      value: 'United States',
      chevron: true,
    });
    d.text(c.x, y + 10, 'The app itself is in English for now.', {
      size: 13,
      color: C.muted,
    });
    y += 40;
    y += settingRow(d, c.x, y, c.w, 'Hide adult titles', {
      sub: 'In Home, search, related titles and person pages',
      toggle: true,
    });
    y += 16;
    d.text(c.x, y, 'Genres you like', { size: 15 });
    d.text(c.x, y + 22, 'Home shows rows from these.', {
      size: 13,
      color: C.muted,
    });
    y += 52;
    let cx = c.x;
    GENRES.forEach(([g, on]) => {
      const w = measure(g, 14).w + 28 + (on ? 18 : 0);
      if (cx + w > c.x + c.w) {
        cx = c.x;
        y += 40;
      }
      ui.chip(d, cx, y, g, { on });
      cx += w + 8;
    });
    s.note(
      'Language and Region open a list to pick from, with a search field. Language: the ones TMDB supports, the system language by default. Region: United States by default (SET-4, decision 19).'
    );
    s.note(
      'Changing either reloads what is on screen in the new language or region. The line under them says the app itself is in English (decision 10).'
    );
    s.note(
      'Hide adult titles is on by default (SET-5). Genres are the onboarding chips with your picks; Home uses them the next time it opens (SET-6).'
    );
    s.note('Privacy: no setting is ever visible to a connection.');
  });
  B.frame('Settings · Content · M · SET-4 SET-5 SET-6', 'phone', (s) => {
    const c = settingsM(s, 'Content');
    let { y } = c;
    y += settingRow(d, c.x, y, c.w, 'Language for titles', {
      value: 'English',
      chevron: true,
      phone: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Region', {
      value: 'United States',
      chevron: true,
      phone: true,
    });
    d.text(c.x, y + 10, 'The app itself is in English for now.', {
      size: 13,
      color: C.muted,
    });
    y += 44;
    y += settingRow(d, c.x, y, c.w, 'Hide adult titles', {
      toggle: true,
      phone: true,
    });
    settingRow(d, c.x, y, c.w, 'Genres you like', {
      sub: 'Comedy, Drama, Sci-Fi and Fantasy',
      chevron: true,
      phone: true,
      last: true,
    });
    s.note(
      'Language and Region each open a list with a search field. Genres opens the onboarding chips (SET-6).'
    );
    s.note('Privacy: no setting is ever visible to a connection.');
  });
  B.frame('Settings · Appearance · D W · SET-7 SET-8', 'desktop', (s) => {
    const c = settingsDW(s, 'Appearance');
    let { y } = c;
    d.text(c.x, y, 'Theme', { size: 15 });
    y += 32;
    ['Dark', 'Light', 'System'].forEach((t, i) => {
      const tx = c.x + i * 184;
      d.group(() => {
        d.rect(tx, y, 168, 120, {
          r: 10,
          rough: 1,
          fill: C.white,
          stroke: i === 0 ? C.ink : C.line,
          sw: i === 0 ? 2 : 1,
        });
        d.rect(tx + 12, y + 12, 144, 64, {
          r: 6,
          fill: [C.dim, C.white, C.faint][i],
          stroke: C.line,
        });
        d.circle(tx + 22, y + 98, 16, {
          fill: i === 0 ? C.ink : C.white,
          stroke: C.ink,
        });
        d.textMid(tx + 38, y + 98, t, { size: 15 });
      });
    });
    y += 144;
    y += settingRow(d, c.x, y, c.w, 'Motion and text size', {
      sub: 'Follow your system settings. Reduce motion there, or make text larger, and the app follows.',
      last: true,
    });
    s.note(
      'Dark is the default; Light and System are designed from the start (decision 9). System follows the device and changes when it does (SET-7).'
    );
    s.note(
      'It applies at once, the window frame included, and is stored on this device: a dark desktop and a phone that follows its system are both normal.'
    );
    s.note(
      'There is no switch for motion or text size: the system setting is the one that counts (SET-8). The line says where to change them.'
    );
    s.note('Privacy: stored on this device only.');
  });
  B.frame('Settings · Appearance · M · SET-7 SET-8', 'phone', (s) => {
    const c = settingsM(s, 'Appearance');
    let { y } = c;
    y += section(d, c.x, y, 'Theme', { phone: true });
    ['Dark', 'Light', 'System'].forEach((t, i) => {
      y += settingRow(d, c.x, y, c.w, t, {
        phone: true,
        last: i === 2,
      });
      if (i === 0) ui.icon(d, 'check', c.x + c.w - 10, y - 26, 18);
    });
    y += 24;
    d.text(
      c.x,
      y,
      wrap(
        'Motion and text size follow your phone’s settings. Change them there, and the app follows.',
        14,
        c.w
      ),
      { size: 14, color: C.muted }
    );
    s.note(
      'A list with a check on the picked theme, as the phone does it. System is the usual pick on a phone.'
    );
    s.note('Privacy: stored on this device only.');
  });
  B.frame('Settings · About · D W · SET-9 SET-10', 'desktop', (s) => {
    const c = settingsDW(s, 'About');
    let { y } = c;
    ui.logo(d, c.x, y, { size: 20 });
    y += 40;
    y += settingRow(d, c.x, y, c.w, 'Version', {
      sub: '1.0.0 (build 142)',
      button: 'Copy',
    });
    y += settingRow(d, c.x, y, c.w, 'Open source licenses', { chevron: true });
    y += settingRow(d, c.x, y, c.w, 'Source code', {
      sub: 'On GitHub',
      link: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Report a problem', {
      sub: 'Opens a new GitHub issue with the version and platform filled in',
      link: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Privacy policy', { link: true });
    y += settingRow(d, c.x, y, c.w, 'Terms', { link: true, last: true });
    y += 20;
    d.group(() => {
      d.rect(c.x, y, 72, 28, { r: 4, rough: 1, fill: C.fill, stroke: C.line });
      d.textMid(c.x + 36, y + 14, 'TMDB', { size: 12, align: 'center' });
    });
    d.text(
      c.x + 88,
      y,
      wrap(
        'This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.',
        13,
        c.w - 88
      ),
      { size: 13, color: C.text }
    );
    s.note(
      'Version and build, with Copy for bug reports. Licenses are generated at build time. Source code and Report a problem open the browser (SET-9).'
    );
    s.note(
      'Privacy policy and Terms come in M11 (#154) and open as pages in the browser.'
    );
    s.note(
      'The TMDB logo is one of the official ones, unchanged, and smaller than the Movie Mates name. The notice is the exact text TMDB asks for (SET-10).'
    );
    s.note(
      'Privacy: Report a problem fills in the version and platform, and nothing else about you.'
    );
  });
  B.frame('Settings · About · M · SET-9 SET-10', 'phone', (s) => {
    const c = settingsM(s, 'About');
    let { y } = c;
    ui.logo(d, c.x, y, { size: 20 });
    y += 40;
    y += settingRow(d, c.x, y, c.w, 'Version', {
      sub: '1.0.0 (142)',
      button: 'Copy',
      phone: true,
    });
    [
      'Open source licenses',
      'Source code',
      'Report a problem',
      'Privacy policy',
      'Terms',
    ].forEach((t, i) => {
      y += settingRow(d, c.x, y, c.w, t, {
        chevron: i === 0,
        link: i > 0,
        phone: true,
        last: i === 4,
      });
    });
    y += 20;
    d.group(() => {
      d.rect(c.x, y, 72, 28, { r: 4, rough: 1, fill: C.fill, stroke: C.line });
      d.textMid(c.x + 36, y + 14, 'TMDB', { size: 12, align: 'center' });
    });
    d.text(
      c.x,
      y + 40,
      wrap(
        'This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.',
        13,
        c.w
      ),
      { size: 13, color: C.text }
    );
    s.note('The same rows and notice as on desktop and web (SET-10).');
    s.note(
      'Privacy: Report a problem fills in the version and platform, and nothing else about you.'
    );
  });
  B.frame('Settings · before accounts · D W · SET-1', 'desktop', (s) => {
    const c = settingsDW(s, 'Content', {
      groups: ['Content', 'Appearance', 'About'],
      beforeAccounts: true,
    });
    let { y } = c;
    y += settingRow(d, c.x, y, c.w, 'Language for titles and descriptions', {
      value: 'English',
      chevron: true,
    });
    y += settingRow(d, c.x, y, c.w, 'Region', {
      value: 'United States',
      chevron: true,
    });
    settingRow(d, c.x, y, c.w, 'Hide adult titles', {
      toggle: true,
      last: true,
    });
    s.note(
      'Before accounts (M5 and M6), only Content, Appearance and About exist, and they are stored on this device (SET-1).'
    );
    s.note(
      'They aren’t moved to the account when it comes in M7 (decision 2).'
    );
    s.note('Privacy: nothing leaves the device.');
  });
  return d;
}
