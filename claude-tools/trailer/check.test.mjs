// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Tests for the trailer check's text helpers, with Node's own runner:
//   node --test claude-tools/trailer/check.test.mjs
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { devToolsAddress, playerError } from './check.mjs';

test('devToolsAddress finds the address once it is printed', () => {
  assert.equal(devToolsAddress('Starting\n'), undefined);
  assert.equal(
    devToolsAddress(
      'Starting\nDevTools listening on ws://127.0.0.1:50123/devtools/browser/ab\n'
    ),
    'ws://127.0.0.1:50123/devtools/browser/ab'
  );
});

test('playerError finds the error code the player shows', () => {
  assert.equal(
    playerError('Video player configuration error\nError 153'),
    'Error 153'
  );
  assert.equal(playerError('Official Trailer'), '');
});
