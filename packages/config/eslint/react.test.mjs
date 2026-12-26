// Tests for the order of props in ./react.mjs. Run with `npm test -w @movie-mates/config`.
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import reactConfig from './react.mjs';

// Only the block that sorts, so the other React rules don't add their own messages.
const sorting = reactConfig.filter((config) => config.plugins?.perfectionist);

/**
 * Lints a piece of code with the props order, and fixes it.
 *
 * @param {string} code - The TypeScript to lint.
 * @param {string} filePath - The name it would have, which decides whether the rule applies.
 * @returns {Promise<string>} The code after the fix, the same when there was nothing to sort.
 * @example
 * await fix('type Props = { b: string; a: string };', 'Heart.tsx'); // 'type Props = { a: string; b: string };'
 */
const fix = async (code, filePath) => {
  const eslint = new ESLint({
    fix: true,
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ['**/*.{ts,tsx}'],
        languageOptions: { parser: tseslint.parser },
      },
      ...sorting,
    ],
  });
  const [result] = await eslint.lintText(code, { filePath });
  return result.output ?? code;
};

const UNSORTED =
  'type Props = { onToggle: (liked: boolean) => void; title: string; onClose?: () => void; className?: string; };';

describe('the order of props', () => {
  it('puts the values first and the functions last, each by name', async () => {
    assert.equal(
      await fix(UNSORTED, 'Heart.tsx'),
      'type Props = { className?: string; title: string; onClose?: () => void; onToggle: (liked: boolean) => void; };'
    );
  });

  it('sorts an interface the same way', async () => {
    assert.equal(
      await fix('interface Props { onA: () => void; b: string; }', 'Heart.tsx'),
      'interface Props { b: string; onA: () => void; }'
    );
  });

  it('leaves the types outside component files alone', async () => {
    assert.equal(await fix(UNSORTED, 'types.ts'), UNSORTED);
  });
});
