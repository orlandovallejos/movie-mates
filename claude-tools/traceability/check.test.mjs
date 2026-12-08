// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Tests for check.mjs, with Node's own test runner: node --test claude-tools/traceability/check.test.mjs
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  check,
  parseComponents,
  parseFrames,
  parseRequirements,
  parseStories,
  report,
} from './check.mjs';

const FEATURE = `# Likes

### LIKE-1 · Like a title

**Clients:** D W M · **Release:** first version

Wireframes: [desktop](../x.png), [phone](../y.png).

### LIKE-2 · Sync in the background

**Clients:** D W M · **Release:** first version

Wireframes: none, it has no screen.

### LIKE-9 · Later idea

**Clients:** D · **Release:** later

## Other heading

Wireframes: [not a story's](z.png).
`;

const FRAMES = `## likes

### Like · D W

![Like · D W](png/a.png)

Stories: LIKE-1, A11Y-6

## kit

### Kit · D W M

![Kit](png/k.png)
`;

/**
 * Runs the check on the small docs above, with every link existing unless named.
 *
 * @param {object} [o] - `frames` (frames.md's text), `missing` (links that don't exist).
 * @returns {ReturnType<typeof check>} The findings.
 * @example
 * run().noFrame;
 * // → []
 */
function run(o = {}) {
  return check({
    stories: parseStories(FEATURE, 'likes.md'),
    requirements: parseRequirements('| A11Y-6 | Focus | axe |\n\nPRIV-1: x.'),
    frames: parseFrames(o.frames ?? FRAMES),
    components: parseComponents(
      '| **Heart** | Like | x | D | ui | — | LIKE-1, PRIV-1 |'
    ),
    exists: (file, link) => !(o.missing ?? []).includes(link),
  });
}

test('reads stories, their release and their Wireframes line', () => {
  const stories = parseStories(FEATURE, 'likes.md');
  assert.deepEqual(
    stories.map((s) => [s.id, s.later, s.links]),
    [
      ['LIKE-1', false, ['../x.png', '../y.png']],
      ['LIKE-2', false, []],
      ['LIKE-9', true, []],
    ]
  );
});

test('reads requirements from tables and from paragraphs', () => {
  assert.deepEqual(
    [
      ...parseRequirements(
        '| A11Y-1 | a | b |\n\nPRIV-2: no ads.\n\nSee PERF-1 below.'
      ),
    ],
    ['A11Y-1', 'PRIV-2']
  );
});

test('a story cited by a frame, or marked none, is covered', () => {
  const r = run();
  assert.deepEqual(r.noFrame, []);
  assert.deepEqual(r.noWireframesLine, []);
  assert.deepEqual(r.unknownInFrames, []);
  assert.deepEqual(r.unknownInComponents, []);
});

test("the kit's frames need no story, other frames do", () => {
  assert.deepEqual(run().frameWithoutStory, []);
  const r = run({ frames: `${FRAMES}\n## states\n\n### Loading · M\n` });
  assert.deepEqual(r.frameWithoutStory, [
    { name: 'Loading · M', file: 'states' },
  ]);
});

test('lists what does not line up', () => {
  const r = run({
    frames: FRAMES.replace('LIKE-1, A11Y-6', 'LIKE-2, LIKE-7'),
    missing: ['../y.png'],
  });
  assert.deepEqual(
    r.noFrame.map((s) => s.id),
    ['LIKE-1']
  );
  assert.deepEqual(
    r.noneButFramed.map((s) => s.id),
    ['LIKE-2']
  );
  assert.deepEqual(r.brokenLinks, [
    { id: 'LIKE-1', file: 'likes.md', link: '../y.png' },
  ]);
  assert.deepEqual(
    r.unknownInFrames.map((u) => u.id),
    ['LIKE-7']
  );
  assert.match(
    report(r),
    /First-version stories with no frame \(1\):\n- LIKE-1 · Like a title/
  );
});

test('says so when everything lines up', () => {
  assert.match(report(run()), /Everything lines up\.\n$/);
});
