// Claude tool: Claude runs and changes this file; people don't edit it by hand. See claude-tools/README.md.
//
// A Claude Code hook (PostToolUse, registered in .claude/settings.json). After Claude runs a Bash command,
// Claude Code passes this script the command and its output as JSON on stdin. When the command opened a
// pull request (`gh pr create` printed the PR's URL), the script prints a note that Claude Code adds to
// Claude's context: run the review-pr skill on that PR now. Anything else prints nothing, so the hook
// never gets in the way.
//
// A hook can't start a skill itself; it can only tell Claude to. The note is worded as a direct step.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Finds the URL of the pull request a `gh pr create` command printed.
 *
 * @param {string} stdout - What the command printed. `gh pr create` ends with the new PR's URL.
 * @returns {{ url: string, number: number } | null} The last PR URL and its number, or `null` when there
 *   is none (the command failed, or printed something else).
 * @example
 * findPrUrl('Creating pull request…\nhttps://github.com/owner/repo/pull/188\n');
 * // → { url: 'https://github.com/owner/repo/pull/188', number: 188 }
 * findPrUrl('a pull request for branch "x" already exists'); // → null
 */
export function findPrUrl(stdout) {
  const matches = [
    ...stdout.matchAll(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/(\d+)/g),
  ];
  if (matches.length === 0) return null;
  const last = matches[matches.length - 1];
  return { url: last[0], number: Number(last[1]) };
}

/**
 * Writes the note for Claude, in the JSON shape a PostToolUse hook prints to add context.
 *
 * @param {number} number - The pull request's number.
 * @param {string} url - The pull request's URL.
 * @returns {string} The JSON to print on stdout.
 * @example
 * JSON.parse(buildContext(188, 'https://github.com/owner/repo/pull/188')).hookSpecificOutput.hookEventName;
 * // → 'PostToolUse'
 */
export function buildContext(number, url) {
  const additionalContext =
    `Pull request #${number} was just opened (${url}). ` +
    `Run the review-pr skill on it now: Skill tool, skill "review-pr", args "${number}". ` +
    'Then tell the user the verdict and the link.';
  return JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext },
  });
}

/**
 * Decides what to print for one hook call.
 *
 * @param {string} input - The hook's JSON from stdin: `tool_input.command` is the Bash command, and
 *   `tool_response.stdout` its output (`tool_response` is a plain string when the command failed).
 * @returns {string} The JSON note when the command opened a PR, otherwise an empty string.
 * @example
 * respond(JSON.stringify({ tool_input: { command: 'git status' }, tool_response: { stdout: '' } }));
 * // → ''
 */
export function respond(input) {
  let payload;
  try {
    payload = JSON.parse(input);
  } catch {
    return '';
  }
  const command = payload?.tool_input?.command ?? '';
  const stdout = payload?.tool_response?.stdout;
  if (!/\bgh\s+pr\s+create\b/.test(command) || typeof stdout !== 'string')
    return '';
  const pr = findPrUrl(stdout);
  return pr ? buildContext(pr.number, pr.url) : '';
}

/**
 * Reads all of stdin as text.
 *
 * @returns {Promise<string>} Everything written to stdin.
 * @example
 * await readStdin(); // → '{"tool_input":{…},"tool_response":{…}}'
 */
async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * Tells whether this file was started as a program (`node after-pr-create.mjs`) rather than imported.
 * Both paths are resolved first, so a symlink in the project's path doesn't make the check fail.
 *
 * @returns {boolean} `true` when Node started this file directly.
 * @example
 * isMain(); // → true under `node claude-tools/pr-review/after-pr-create.mjs`, false when imported
 */
function isMain() {
  if (!process.argv[1]) return false;
  try {
    return (
      fs.realpathSync(process.argv[1]) ===
      fs.realpathSync(fileURLToPath(import.meta.url))
    );
  } catch {
    return false;
  }
}

// Run only when started as a program, so the functions above can be imported to test them.
if (isMain()) {
  const output = respond(await readStdin());
  if (output) process.stdout.write(`${output}\n`);
}
