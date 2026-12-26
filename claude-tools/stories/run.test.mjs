// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Tests for the stories tool's helpers, with Node's own runner:
//   node --test claude-tools/stories/run.test.mjs
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstLine, pagesOf, sizeOf } from './run.mjs';

const index = {
  entries: {
    a: { id: 'common-button--primary', type: 'story' },
    b: { id: 'common-appbar--default', type: 'story' },
    c: { id: 'common-button--docs', type: 'docs' },
  },
};

test('pagesOf opens each story in both themes, and skips docs pages', () => {
  assert.deepEqual(
    pagesOf(index).map(({ name }) => name),
    [
      'common-button--primary.dark',
      'common-button--primary.light',
      'common-appbar--default.dark',
      'common-appbar--default.light',
    ]
  );
});

test('pagesOf keeps only the stories asked for', () => {
  const pages = pagesOf(index, 'common-button');
  assert.equal(pages.length, 2);
  assert.match(pages[1].url, /id=common-button--primary.*globals=theme:light$/);
});

test('firstLine drops the colors and the rest of the message', () => {
  assert.equal(firstLine('\u001b[31mboom\u001b[39m\n\n<html>'), 'boom');
});

test('sizeOf reads width x height, and refuses anything else', () => {
  assert.deepEqual(sizeOf('390x844'), { width: 390, height: 844 });
  assert.equal(sizeOf(undefined), undefined);
  assert.throws(() => sizeOf('phone'), /Not a size/);
});
