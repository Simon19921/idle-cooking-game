// Stop and TaskCompleted hook (docs/TEAM.md, section 5): a session that changed files can't call its work done
// while `npm run check` fails. It sends the session back at most three times, then lets it stop.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const most = 3;
if (process.env.CI) process.exit(0); // the reviewers of pull requests run in GitHub Actions: they judge, they don't build
const dir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const input = (() => {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
})();
const git = (...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

let changed = false;
let gitDir = '';
try {
  gitDir = git('rev-parse', '--absolute-git-dir');
  const ahead = (() => {
    try {
      return git('rev-list', '--count', 'origin/main..HEAD') !== '0';
    } catch {
      return false;
    }
  })();
  changed = git('status', '--porcelain') !== '' || ahead;
} catch {
  process.exit(0); // not a git checkout: nothing to judge
}
if (!changed) process.exit(0);

const node24 = '/opt/node24/bin';
const env = { ...process.env, PATH: existsSync(node24) ? `${node24}:${process.env.PATH}` : process.env.PATH };
const count = join(gitDir, `claude-check-blocks-${String(input.session_id || 'none').replace(/[^\w-]/g, '')}`);
// Without the packages the checks can't run: that is no pass. The session is sent back to install them, as for a failing check.
const installed = existsSync(join(dir, 'node_modules'));
const run = installed
  ? spawnSync('npm', ['run', 'check'], { cwd: dir, env, encoding: 'utf8' })
  : { status: 1, stdout: 'The packages are not installed, so the checks could not run: npm install, then npm run check.', stderr: '' };
if (run.status === 0) {
  writeFileSync(count, '0');
  process.exit(0);
}

const times = (existsSync(count) ? Number(readFileSync(count, 'utf8')) || 0 : 0) + 1;
writeFileSync(count, String(times));
if (times > most) process.exit(0); // CLAUDE.md: say which check fails instead of calling it done
const tail = `${run.stdout}\n${run.stderr}`.trim().split('\n').slice(-25).join('\n');
process.stderr.write(`npm run check fails (${times} of ${most}). Fix it before calling the work done, or say which check fails and why.\n${tail}\n`);
process.exit(2);
