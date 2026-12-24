// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// Tests for the made-up pictures: node --test claude-tools/screenshots/samples.test.mjs

/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pictureFor, SAMPLES } from './samples.mjs';

test('draws each poster in its sample color', () => {
  Object.entries(SAMPLES).forEach(([name, color]) => {
    const url = `https://image.tmdb.org/t/p/w780/${name}.jpg`;
    assert.ok(pictureFor(url).includes(`fill="${color}"`));
  });
});

test('draws any other picture as the black to white backdrop', () => {
  const svg = pictureFor('https://image.tmdb.org/t/p/w1280/backdrop.jpg');
  assert.ok(svg.includes('#000') && svg.includes('#fff'));
});
