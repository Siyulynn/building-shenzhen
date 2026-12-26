// Publish the playable game (apps/slice-ui) to /play/ on the gh-pages branch.
// Leaves the atlas at / and the review pages at /review/ untouched.
import { execFileSync, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const app = import.meta.dirname;
const root = resolve(app, '../..');
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });
const capture = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim();

// 1. Build the playable game with relative asset paths.
execSync('npm run build:play', { cwd: root, stdio: 'inherit' });
const dist = join(app, 'dist');
for (const req of ['index.html', 'assets']) {
  if (!existsSync(join(dist, req))) {
    throw Error(`Missing ${req} in ${dist}; build:play did not produce the expected output.`);
  }
}

// 2. Replace only play/ on gh-pages. Skip dist/grid/ (git-ignored Spike A files for dev).
const origin = capture('git', ['remote', 'get-url', 'origin'], root);
if (!origin) throw Error('Add a git remote named origin before publishing.');
const branch = capture('git', ['rev-parse', '--abbrev-ref', 'HEAD'], root);
const head = capture('git', ['rev-parse', '--short', 'HEAD'], root);

const scratch = mkdtempSync(join(tmpdir(), 'bs-play-pages-'));
try {
  if (capture('git', ['ls-remote', '--heads', 'origin', 'gh-pages'], root)) {
    // Keep line endings as stored so files outside play/ never show up as changed.
    run('git', ['clone', '-q', '--depth', '1', '--single-branch', '--branch', 'gh-pages', '-c', 'core.autocrlf=false', origin, scratch], root);
  } else {
    run('git', ['init', '-q'], scratch);
    run('git', ['checkout', '-q', '-b', 'gh-pages'], scratch);
    run('git', ['remote', 'add', 'origin', origin], scratch);
  }
  const playDir = join(scratch, 'play');
  rmSync(playDir, { recursive: true, force: true });
  mkdirSync(playDir, { recursive: true });
  cpSync(join(dist, 'index.html'), join(playDir, 'index.html'));
  cpSync(join(dist, 'assets'), join(playDir, 'assets'), { recursive: true });

  run('git', ['add', '-A'], scratch);
  if (!capture('git', ['status', '--porcelain'], scratch)) {
    console.log('The published game at /play/ is already up to date.');
  } else {
    const label = branch && branch !== 'HEAD' ? `${branch} ${head}` : head;
    run('git', ['commit', '-q', '-m', `Update the playable game at /play/ (${label})`], scratch);
    // Never force: if someone else published meanwhile, git refuses and a second run picks up their version.
    run('git', ['push', 'origin', 'gh-pages'], scratch);
    console.log(`Published ${dist} to ${origin} gh-pages (/play/)`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
