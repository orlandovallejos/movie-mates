// Tests for ./tailwind.mjs: lints small JSX snippets and checks which classes are rejected.
// Run with `npm test -w @movie-mates/config` (Node's own test runner, no Jest needed).
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { ESLint } from 'eslint';
import tailwind, { restrictedClasses } from './tailwind.mjs';

const eslint = new ESLint({
  cwd: import.meta.dirname,
  overrideConfigFile: true,
  overrideConfig: [
    {
      languageOptions: {
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
    },
    ...tailwind({
      files: ['**/*.jsx'],
      entryPoint: path.join(import.meta.dirname, 'fixtures/theme.css'),
      runtimeVariables: ['--poster-tint'],
      legacyClasses: ['title'],
    }),
  ],
});

/**
 * Lints one line of JSX and returns the rules that reported a problem.
 *
 * @param {string} code - JSX, such as `<div className="p-4" />`.
 * @returns {Promise<string[]>} The rule ids, without the plugin prefix, in the order reported.
 * @example
 * await problems('<div className="bg-red-500" />'); // ['no-unknown-classes']
 */
const problems = async (code) => {
  const [result] = await eslint.lintText(code, { filePath: 'example.jsx' });
  return result.messages.map((message) =>
    (message.ruleId ?? message.message).replace('better-tailwindcss/', '')
  );
};

describe('tailwind lint rules', () => {
  it('allows token classes', async () => {
    assert.deepEqual(
      await problems(
        '<div className="bg-card p-4 text-muted-foreground hover:bg-card/80" />'
      ),
      []
    );
  });

  it("rejects Tailwind's palette, which the theme clears", async () => {
    assert.deepEqual(await problems('<div className="bg-red-500" />'), [
      'no-unknown-classes',
    ]);
  });

  // One test per value, so a failure names the class.
  for (const name of [
    'bg-[#123456]',
    'top-[13px]',
    'font-[Arial]',
    'hover:top-[13px]',
    'bg-card/[0.5]',
    '[mask-type:alpha]',
    '[&_svg]:top-[1px]',
    'min-[900px]:p-4',
    '@[400px]:p-4',
    'duration-200',
  ]) {
    it(`rejects ${name}`, async () => {
      assert.deepEqual(await problems(`<div className="${name}" />`), [
        'no-restricted-classes',
      ]);
    });
  }

  it('checks classes inside cn() and cva() too', async () => {
    assert.deepEqual(await problems('cn("p-4", "top-[13px]");'), [
      'no-restricted-classes',
    ]);
    assert.deepEqual(
      await problems('cva("p-4", { variants: { a: { b: "bg-red-500" } } });'),
      ['no-unknown-classes']
    );
  });

  it('allows variants that pick elements, as shadcn uses', async () => {
    assert.deepEqual(
      await problems(
        `<div className="[&_svg]:size-4 has-[>svg]:p-3 data-[state=open]:bg-card [&_svg:not([class*='size-'])]:size-4 [&_[cmdk-group-heading]]:px-2 supports-[display:grid]:p-4 [&:not(.hidden)]:p-4" />`
      ),
      []
    );
  });

  it('allows the motion tokens', async () => {
    assert.deepEqual(
      await problems('<div className="duration-fast ease-enter" />'),
      []
    );
  });

  it('allows only the listed runtime variables', async () => {
    assert.deepEqual(
      await problems(
        '<div className="bg-(--poster-tint) hover:bg-(--poster-tint)/50 bg-(color:--poster-tint)" />'
      ),
      []
    );
    assert.deepEqual(
      await problems('<div className="bg-(--poster-tint-x)" />'),
      ['no-restricted-classes']
    );
    assert.deepEqual(await problems('<div className="bg-(--other)" />'), [
      'no-restricted-classes',
    ]);
  });

  it('ignores the legacy class names it is given, and only those', async () => {
    assert.deepEqual(await problems('<span className="title" />'), []);
    assert.deepEqual(await problems('<span className="subtitle" />'), [
      'no-unknown-classes',
    ]);
  });
});

describe('restrictedClasses', () => {
  it('rejects every variable when none is allowed', () => {
    const variables = restrictedClasses([]).at(-1);
    assert.match('bg-(--poster-tint)', new RegExp(variables.pattern));
  });
});
