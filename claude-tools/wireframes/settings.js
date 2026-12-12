// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// The pieces every settings screen shares (#160): a settings row and its switch, a section heading, and the
// start of a settings screen on desktop and web and on the phone. profile.js and account.js use them.
import { C, measure, wrap } from './lib';
import * as ui from './ui';
import { desktopApp, pageTitle, phoneApp } from './frames';

/** The settings groups, in the order SET-1 gives them. Desktop app (SET-12) comes later. */
export const GROUPS = [
  'Account',
  'Notifications',
  'Content',
  'Appearance',
  'About',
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
export function settingRow(d, x, y, w, label, o = {}) {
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
export function section(d, x, y, text, o = {}) {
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
 * @returns {{ x: number, y: number, w: number, app: object }} Where the group's rows start, their width,
 *   and `app`, the content area beside the sidebar (from `desktopApp`).
 * @example
 * // in a desktop frame at (16, 16)
 * settingsDW(s, 'Account');
 * // → { x: 536, y: 161, w: 560, app: { x: 256, y: 44, w: 1040, h: 772, bottom: 816 } }
 */
export function settingsDW(s, group, o = {}) {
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
  return { x: px, y: top + 48, w: 560, app: a };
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
export function settingsM(s, title) {
  const { d } = s;
  const a = phoneApp(s, { active: 'Profile' });
  const hh = ui.phoneHeader(d, a.x, a.y, a.w, { back: 'Settings', title });
  return { x: a.x + 16, y: a.y + hh + 16, w: a.w - 32 };
}

/**
 * Draws Settings → Account on desktop and web: email, sign-in methods, Sign out, Download my data, and
 * Delete account set apart at the end (SET-2).
 *
 * @param {object} s - The desktop screen, from `Board.frame`.
 * @returns {ReturnType<typeof settingsDW>} The rows' place, and the content area, from `settingsDW`.
 * @example
 * // in a desktop frame at (16, 16)
 * accountDW(s).app;
 * // → { x: 256, y: 44, w: 1040, h: 772, bottom: 816 }, after drawing the 5 rows
 */
export function accountDW(s) {
  const { d } = s;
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
  return c;
}

/**
 * Draws Settings → Account on the phone, with the same rows as on desktop and web (SET-2).
 *
 * @param {object} s - The phone screen, from `Board.frame`.
 * @returns {void}
 * @example
 * accountM(s);
 * // draws the 5 rows under Back to Settings, with Delete account set apart at the end
 */
export function accountM(s) {
  const { d } = s;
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
}
