// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Tests for the screenshot tool's options, with Node's own runner:
//   node --test claude-tools/screenshots/run.test.mjs
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { flagValue, parseArgs } from './run.mjs';

test('flagValue reads the value after a flag', () => {
  assert.equal(flagValue(['--out', 'shots'], '--out'), 'shots');
  assert.equal(flagValue(['--out', 'shots'], '--main'), undefined);
});

test('flagValue refuses a flag with no value', () => {
  assert.throws(() => flagValue(['--out'], '--out'), /--out needs a value/);
  assert.throws(
    () => flagValue(['--out', '--main', 'x'], '--out'),
    /--out needs a value/
  );
});

test('parseArgs needs --out, and runs the default build without --main', () => {
  assert.throws(() => parseArgs([]), /--out <folder>/);
  const { out, main } = parseArgs(['--out', 'shots']);
  assert.equal(out, path.resolve('shots'));
  assert.match(main, /apps\/desktop\/release\/app\/dist\/main\/main\.js$/);
});

test('parseArgs takes another build with --main', () => {
  const { main } = parseArgs(['--out', 'shots', '--main', '/tmp/x/main.js']);
  assert.equal(main, '/tmp/x/main.js');
});
