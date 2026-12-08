// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Checks traceability: that every story has a screen, every screen has a story, and the links between them
// work (story → frame → component). It reads the docs only and writes nothing.
//
//   node claude-tools/traceability/check.mjs          print the report; exit 1 when something is missing
//   node claude-tools/traceability/check.mjs --json   the same findings as JSON, for another tool
//
// Where it looks:
// - stories: the "### ID · Title" sections of docs/product/features/*.md, with their **Release:** and
//   "Wireframes:" lines;
// - requirements: the IDs of docs/product/non-functional.md (A11Y-1, …), in a table's first column or at the
//   start of a paragraph ("PRIV-1: …"). A frame may cite them, and they need no frame of their own;
// - frames: docs/design/wireframes/frames.md, written by the export script, with each frame's "Stories:";
// - components: the rows of docs/design/components.md, and the IDs they cite.
//
// A story with no screen of its own (such as one about what happens in the background) says so with a
// line "Wireframes: none", followed by why. Such a story counts as covered.
//
// A frame counts when it cites a story or a requirement. The kit's frames are the exception: they show the
// components, not a screen, so they need neither (see KIT_AREAS).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, '../..');
const FEATURES = path.join(repo, 'docs/product/features');
const NON_FUNCTIONAL = path.join(repo, 'docs/product/non-functional.md');
const FRAMES = path.join(repo, 'docs/design/wireframes/frames.md');
const COMPONENTS = path.join(repo, 'docs/design/components.md');
const ID = /\b[A-Z][A-Z0-9]*-\d+\b/g;
/** The wireframe files whose frames show components rather than screens, so they cite no story. */
const KIT_AREAS = new Set(['kit']);

/**
 * Reads the stories of one feature file.
 *
 * @param {string} text - The file's Markdown.
 * @param {string} file - Its name, to say where a story is.
 * @returns {{ id: string, title: string, file: string, later: boolean, wireframes: string | null,
 *   links: string[] }[]} Each story: its ID and title, whether it's for later, its "Wireframes:" line (null
 *   when there's none) and the PNG paths that line links to.
 * @example
 * parseStories('### LIKE-1 · Like a title\n\n**Clients:** D W M · **Release:** first version\n\nWireframes: [a](x.png).', 'likes.md');
 * // → [{ id: 'LIKE-1', title: 'Like a title', file: 'likes.md', later: false,
 * //      wireframes: 'Wireframes: [a](x.png).', links: ['x.png'] }]
 */
export function parseStories(text, file) {
  const stories = [];
  let current = null;
  for (const line of text.split('\n')) {
    const heading = line.match(/^### ([A-Z][A-Z0-9]*-\d+) · (.+)$/);
    if (heading) {
      current = {
        id: heading[1],
        title: heading[2].trim(),
        file,
        later: false,
        wireframes: null,
        links: [],
      };
      stories.push(current);
    } else if (/^#{1,3} /.test(line)) {
      // Any other heading ends the story
      current = null;
    } else if (current) {
      if (/\*\*Release:\*\* later\b/.test(line)) current.later = true;
      if (line.startsWith('Wireframes:')) {
        current.wireframes = line;
        current.links = [...line.matchAll(/\]\(([^)]+\.png)\)/g)].map(
          (m) => m[1]
        );
      }
    }
  }
  return stories;
}

/**
 * Reads the requirement IDs from non-functional.md: the first column of its tables, and the paragraphs that
 * start with an ID and a colon.
 *
 * @param {string} text - The file's Markdown.
 * @returns {Set<string>} The IDs.
 * @example
 * parseRequirements('| A11Y-1 | Every screen meets WCAG 2.2 AA | axe |\n\nPRIV-2: no ads, no tracking.');
 * // → Set { 'A11Y-1', 'PRIV-2' }
 */
export function parseRequirements(text) {
  const ids = new Set();
  for (const line of text.split('\n')) {
    const m = line.match(/^(?:\| *)?([A-Z][A-Z0-9]*-\d+)(?: *\||:)/);
    if (m) ids.add(m[1]);
  }
  return ids;
}

/**
 * Reads the frames from frames.md: each frame's name, its file and the IDs on its "Stories:" line.
 *
 * @param {string} text - The Markdown the export script writes.
 * @returns {{ name: string, file: string, ids: string[] }[]} Each frame.
 * @example
 * parseFrames('## shell\n\n### Loading · M\n\n![Loading · M](png/x.png)\n\nStories: HOME-1, LIKE-2\n');
 * // → [{ name: 'Loading · M', file: 'shell', ids: ['HOME-1', 'LIKE-2'] }]
 */
export function parseFrames(text) {
  const frames = [];
  let file = '';
  let current = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) file = line.slice(3).trim();
    else if (line.startsWith('### ')) {
      current = { name: line.slice(4).trim(), file, ids: [] };
      frames.push(current);
    } else if (current && line.startsWith('Stories:'))
      current.ids = line.match(ID) ?? [];
  }
  return frames;
}

/**
 * Reads the components from the tables in components.md, and the IDs each row cites.
 *
 * @param {string} text - The file's Markdown.
 * @returns {{ name: string, ids: string[] }[]} Each component, by its bold name.
 * @example
 * parseComponents('| **Toast** | A short message | info | D, W, M | Shared | sonner | M7 (NOTIF-4) |');
 * // → [{ name: 'Toast', ids: ['NOTIF-4'] }]
 */
export function parseComponents(text) {
  const components = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^\| \*\*([^*]+)\*\*/);
    if (m) components.push({ name: m[1], ids: line.match(ID) ?? [] });
  }
  return components;
}

/**
 * Compares the stories, the frames and the components, and lists what doesn't line up.
 *
 * @param {object} input - What the parsers read: `stories`, `requirements`, `frames`, `components`, and
 *   `exists(file, link)`, which says whether a link in a story's file points to a file.
 * @returns {{ counts: object, noFrame: object[], noWireframesLine: object[], noneButFramed: object[],
 *   brokenLinks: object[], frameWithoutStory: object[], unknownInFrames: object[],
 *   unknownInComponents: object[] }} The counts, and each kind of problem.
 * @example
 * check({ stories, requirements, frames, components, exists: () => true }).noFrame;
 * // → [{ id: 'AUTH-13', title: 'Sign out', file: 'accounts.md' }, …], on main before #196 to #201
 */
export function check({ stories, requirements, frames, components, exists }) {
  const known = new Set([...stories.map((s) => s.id), ...requirements]);
  const framed = new Set(frames.flatMap((f) => f.ids));
  const firstVersion = stories.filter((s) => !s.later);
  const declaredNone = (s) => /^Wireframes: none\b/.test(s.wireframes ?? '');
  const brief = ({ id, title, file }) => ({ id, title, file });
  return {
    counts: {
      stories: stories.length,
      firstVersion: firstVersion.length,
      frames: frames.length,
      components: components.length,
    },
    noFrame: firstVersion
      .filter((s) => !framed.has(s.id) && !declaredNone(s))
      .map(brief),
    noWireframesLine: firstVersion
      .filter((s) => framed.has(s.id) && !s.wireframes)
      .map(brief),
    noneButFramed: stories
      .filter((s) => framed.has(s.id) && declaredNone(s))
      .map(brief),
    brokenLinks: stories.flatMap((s) =>
      s.links
        .filter((link) => !exists(s.file, link))
        .map((link) => ({ id: s.id, file: s.file, link }))
    ),
    frameWithoutStory: frames
      .filter((f) => f.ids.length === 0 && !KIT_AREAS.has(f.file))
      .map(({ name, file }) => ({ name, file })),
    unknownInFrames: frames.flatMap((f) =>
      f.ids
        .filter((id) => !known.has(id))
        .map((id) => ({ id, frame: f.name, file: f.file }))
    ),
    unknownInComponents: components.flatMap((c) =>
      c.ids
        .filter((id) => !known.has(id))
        .map((id) => ({ id, component: c.name }))
    ),
  };
}

/**
 * Turns the findings into the report people read: the counts, then one list per kind of problem.
 *
 * @param {ReturnType<typeof check>} r - The findings.
 * @returns {string} The report, in Markdown.
 * @example
 * report(findings);
 * // → 'Traceability: 109 stories (95 for the first version), 135 frames, 37 components.\n\n…'
 */
export function report(r) {
  const c = r.counts;
  const out = [
    `Traceability: ${c.stories} stories (${c.firstVersion} for the first version), ${c.frames} frames, ${c.components} components.`,
  ];
  const section = (title, items, line) => {
    if (!items.length) return;
    out.push(
      '',
      `${title} (${items.length}):`,
      ...items.map((i) => `- ${line(i)}`)
    );
  };
  section(
    'First-version stories with no frame',
    r.noFrame,
    (s) => `${s.id} · ${s.title} (${s.file})`
  );
  section(
    'Stories with a frame but no "Wireframes:" line',
    r.noWireframesLine,
    (s) => `${s.id} · ${s.title} (${s.file})`
  );
  section(
    'Stories that say "Wireframes: none" but a frame cites',
    r.noneButFramed,
    (s) => `${s.id} · ${s.title} (${s.file})`
  );
  section(
    'Wireframes links to a file that does not exist',
    r.brokenLinks,
    (l) => `${l.id} (${l.file}): ${l.link}`
  );
  section(
    'Frames with no story',
    r.frameWithoutStory,
    (f) => `${f.name} (${f.file})`
  );
  section(
    'Frames citing an ID that is not a story or a requirement',
    r.unknownInFrames,
    (u) => `${u.id} in "${u.frame}" (${u.file})`
  );
  section(
    'Components citing an ID that is not a story or a requirement',
    r.unknownInComponents,
    (u) => `${u.id} in ${u.component}`
  );
  if (out.length === 1) out.push('', 'Everything lines up.');
  return `${out.join('\n')}\n`;
}

/**
 * Reads the docs, runs the check and prints the report (or JSON with `--json`).
 *
 * @param {string[]} args - The arguments after the script's name.
 * @returns {number} The exit code: 0 when everything lines up, 1 when something is missing.
 * @example
 * // node claude-tools/traceability/check.mjs
 * main([]);
 * // prints the report and returns 1 while some stories have no frame
 */
function main(args) {
  const read = (file) => fs.readFileSync(file, 'utf8');
  const stories = fs
    .readdirSync(FEATURES)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .flatMap((f) => parseStories(read(path.join(FEATURES, f)), f));
  const r = check({
    stories,
    requirements: parseRequirements(read(NON_FUNCTIONAL)),
    frames: parseFrames(read(FRAMES)),
    components: parseComponents(read(COMPONENTS)),
    // A link is relative to the story's file
    exists: (file, link) =>
      fs.existsSync(path.join(path.dirname(path.join(FEATURES, file)), link)),
  });
  if (args.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else process.stdout.write(report(r));
  const problems = Object.entries(r).filter(([key]) => key !== 'counts');
  return problems.some(([, list]) => list.length) ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  process.exitCode = main(process.argv.slice(2));
