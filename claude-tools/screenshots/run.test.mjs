// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Tests for the screenshot tool's options, with Node's own runner:
//   node --test claude-tools/screenshots/run.test.mjs
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { describeFont, flagValue, hostsOf, parseArgs } from './run.mjs';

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

test('hostsOf lists each host once, sorted, and groups the rest by scheme', () => {
  assert.deepEqual(
    hostsOf([
      'https://image.tmdb.org/t/p/w500/a.jpg',
      'file:///app/dist/renderer/index.html',
      'https://image.tmdb.org/t/p/w500/b.jpg',
      'https://fonts.gstatic.com/s/spartan/v22/a.ttf',
      'data:image/svg+xml,<svg/>',
    ]),
    ['data:', 'file:', 'fonts.gstatic.com', 'image.tmdb.org']
  );
  assert.deepEqual(hostsOf([]), []);
});

test('describeFont gives the family without quotes, the weight and the style', () => {
  assert.equal(
    describeFont({
      family: '"League Spartan"',
      weight: '100 900',
      style: 'normal',
    }),
    'League Spartan, weight 100 900, normal'
  );
  assert.equal(
    describeFont({ family: 'Spartan', weight: '600', style: 'normal' }),
    'Spartan, weight 600, normal'
  );
});
