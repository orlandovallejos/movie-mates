// Replaces the baselines with the pictures CI took of your last pushed commit (#134):
//
//   npm run screenshots:update
//
// It downloads them instead of taking them here, because letters are drawn differently on each system, and
// CI's Linux is the one that compares. When the `screenshots` job fails, it takes every picture again and
// uploads the set. Needs the GitHub CLI (`gh`), signed in.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASELINES = path.join(import.meta.dirname, 'baselines');

/**
 * Runs a program and gives back what it printed. Throws when the program fails.
 *
 * @param {string} program - The program's name.
 * @param {...string} args - Its arguments.
 * @returns {string} What it printed, without the last line break.
 * @example
 * run('git', 'rev-parse', '--short', 'HEAD'); // → '83e5dec'
 */
function run(program, ...args) {
  return execFileSync(program, args, { encoding: 'utf8' }).trim();
}

/**
 * Stops the command with a message, without a stack trace: these are things to do, not bugs.
 *
 * @param {string} message - What to do about it.
 * @returns {never} It ends the process.
 * @example
 * stop('Push your commit first.'); // prints it, and exits with 1
 */
function stop(message) {
  console.error(message);
  process.exit(1);
}

/**
 * Lists the pictures in a folder.
 *
 * @param {string} folder - The folder's path.
 * @returns {string[]} The names of its PNG files.
 * @example
 * picturesIn('screenshots/baselines'); // → ['common-button--primary-dark.png', …]
 */
function picturesIn(folder) {
  return fs.readdirSync(folder).filter((file) => file.endsWith('.png'));
}

const commit = run('git', 'rev-parse', 'HEAD');
const [ciRun] = JSON.parse(
  run(
    ...['gh', 'run', 'list', '--workflow', 'ci.yml', '--commit', commit],
    ...['--limit', '1', '--json', 'databaseId,url']
  )
);
if (!ciRun) {
  stop('CI has not run on your last commit. Push it, and open a pull request.');
}

const id = String(ciRun.databaseId);
const { jobs } = JSON.parse(run('gh', 'run', 'view', id, '--json', 'jobs'));
const job = jobs.find(({ name }) => name === 'screenshots');
if (!job) stop(`That CI run has no screenshots job: ${ciRun.url}`);
if (job.status !== 'completed') {
  stop(`The screenshots job has not finished. Try again soon: ${ciRun.url}`);
}
if (job.conclusion === 'success') {
  stop('The screenshots job passed: the baselines are already up to date.');
}

const downloaded = fs.mkdtempSync(path.join(os.tmpdir(), 'baselines-'));
try {
  run(
    ...['gh', 'run', 'download', id],
    ...['--name', 'screenshots-baselines', '--dir', downloaded]
  );
} catch {
  stop(`CI has no new pictures. Did a story crash? See ${ciRun.url}`);
}

// All of them, not only the new ones: the picture of a deleted story has to go.
fs.mkdirSync(BASELINES, { recursive: true });
picturesIn(BASELINES).forEach((file) => fs.rmSync(path.join(BASELINES, file)));
const pictures = picturesIn(downloaded);
pictures.forEach((file) =>
  fs.copyFileSync(path.join(downloaded, file), path.join(BASELINES, file))
);
fs.rmSync(downloaded, { recursive: true });

console.log(`${pictures.length} baselines. Look at what changed, then commit.`);
