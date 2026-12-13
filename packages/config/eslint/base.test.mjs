// Tests for ./base.mjs's helpers. Run with `npm test -w @movie-mates/config`.
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SCRIPT_FILES, scriptsOnly } from './base.mjs';

describe('scriptsOnly', () => {
  it('limits a config without files to scripts', () => {
    assert.deepEqual(scriptsOnly([{ rules: { eqeqeq: 'error' } }]), [
      { files: SCRIPT_FILES, rules: { eqeqeq: 'error' } },
    ]);
  });

  it('keeps the files a config already names', () => {
    const tests = { files: ['**/*.test.ts'], rules: {} };
    assert.deepEqual(scriptsOnly([tests]), [tests]);
  });

  it('covers JavaScript and TypeScript, and not CSS', () => {
    const [pattern] = SCRIPT_FILES;
    for (const extension of [
      'js',
      'mjs',
      'cjs',
      'jsx',
      'ts',
      'mts',
      'cts',
      'tsx',
    ]) {
      assert.ok(pattern.includes(extension), extension);
    }
    assert.ok(!pattern.includes('css'));
  });
});
