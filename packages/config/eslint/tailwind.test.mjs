// Tests for ./tailwind.mjs: lints small JSX and CSS snippets and checks which classes and values are
// rejected.
// Run with `npm test -w @movie-mates/config` (Node's own test runner, no Jest needed).
/* eslint-disable import/extensions -- no bundler here, so Node needs the .mjs */
/* eslint-disable no-template-curly-in-string -- the snippets are JSX source, and some hold template literals */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { ESLint } from 'eslint';
import tailwind, { restrictedClasses, restrictedStyles } from './tailwind.mjs';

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
      cssFiles: ['**/*.css'],
    }),
  ],
});

/**
 * Lints one snippet and returns the rules that reported a problem.
 *
 * @param {string} code - JSX, such as `<div className="p-4" />`, or CSS.
 * @param {string} [filePath] - The file name it's linted as; its extension picks JSX or CSS.
 * @returns {Promise<string[]>} The rule ids, without the plugin prefix, in the order reported.
 * @example
 * await problems('<div className="bg-red-500" />'); // ['no-unknown-classes']
 * await problems('.a { margin: 13px; }', 'example.css'); // ['no-restricted-syntax']
 */
const problems = async (code, filePath = 'example.jsx') => {
  const [result] = await eslint.lintText(code, { filePath });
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

  it('rejects a class name the theme does not define', async () => {
    assert.deepEqual(await problems('<span className="title" />'), [
      'no-unknown-classes',
    ]);
  });
});

describe('inline styles', () => {
  // One test per style, so a failure names it.
  for (const style of [
    "{ color: '#fff' }",
    "{ color: '#12345678' }",
    "{ background: 'rgb(0 0 0 / 50%)' }",
    '{ boxShadow: `0 0 4px ${shadow}` }',
    '{ color: `rgba(0, 0, 0, ${alpha})` }',
    "{ top: '13px' }",
    "{ width: 'calc(100% - 0.5px)' }",
    '{ left: 12 }',
    "{ '--other': value }",
    '{ marginTop: -8 }',
    '{ top: open ? 8 : 0 }',
    '{ top: open && 8 }',
    '{ marginTop: open ? -8 : 0 }',
    '{ zIndex: 10 }',
    "{ color: 'hsl(0 0% 100%)' }",
    "{ color: 'oklch(0.2 0 0)' }",
  ]) {
    it(`rejects style={${style}}`, async () => {
      assert.deepEqual(await problems(`<div style={${style}} />`), [
        'no-restricted-syntax',
      ]);
    });
  }

  it('allows runtime values, the listed CSS variables and 0', async () => {
    assert.deepEqual(
      await problems(
        "<div style={{ backgroundImage: `url(${src})`, '--poster-tint': tint, opacity: level, margin: 0 }} />"
      ),
      []
    );
  });

  it('allows an SVG reference and a number inside a call', async () => {
    assert.deepEqual(
      await problems(
        "<div style={{ mask: 'url(#fade-mask)', backgroundImage: `url(${image(path, 500)})`, color: 'color-mix(in srgb, var(--poster-tint) 50%, transparent)' }} />"
      ),
      []
    );
  });

  it('only checks the style attribute', async () => {
    assert.deepEqual(
      await problems('<a href="#fff" title="13px" data-size={12} />'),
      []
    );
  });

  it('keeps the base preset entries for the same rule', () => {
    // Without them, this preset's list would replace the base's for the renderer's files.
    const [config] = tailwind({ files: ['*.jsx'], entryPoint: 'theme.css' });
    const selectors = config.rules['no-restricted-syntax']
      .slice(1)
      .map(({ selector }) => selector);
    assert.ok(selectors.includes('ForInStatement'));
    assert.equal(selectors.length, 3 + restrictedStyles([]).length);
  });
});

describe('CSS files', () => {
  for (const declaration of [
    'color: #fff',
    'color: rgb(0 0 0 / 50%)',
    'color: rgba(0, 0, 0, 0.5)',
    'color: hsl(0 0% 100%)',
    'color: oklch(0.2 0 0)',
    'margin: 13px',
    '--brand: #123456',
    '--gap: 4px',
  ]) {
    it(`rejects ${declaration}`, async () => {
      assert.deepEqual(
        await problems(`.a { ${declaration}; }`, 'example.css'),
        ['no-restricted-syntax']
      );
    });
  }

  it("allows tokens, other units, and Tailwind's own syntax", async () => {
    assert.deepEqual(
      await problems(
        [
          "@import 'tailwindcss/utilities.css' layer(utilities) source(none);",
          "@source './';",
          '@theme { --color-surface: var(--color-card); }',
          '@utility h-hero { height: 75vh; }',
          '.a { color: var(--color-card); margin: 1rem; border-width: 0; }',
          '.b { mask: url(#fade-mask); color: color-mix(in srgb, var(--color-card) 50%, transparent); }',
        ].join('\n'),
        'example.css'
      ),
      []
    );
  });
});

describe('restrictedClasses', () => {
  it('rejects every variable when none is allowed', () => {
    const variables = restrictedClasses([]).at(-1);
    assert.match('bg-(--poster-tint)', new RegExp(variables.pattern));
  });
});
