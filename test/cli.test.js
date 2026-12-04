'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const CLI = path.join(REPO_ROOT, 'bin', 'cli.js');

function runCli(args, options = {}) {
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd: options.cwd || REPO_ROOT,
    encoding: 'utf8',
  });
}

function makeTemp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'axion-dev-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function readIfExists(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
}

function frontmatterKeys(content) {
  assert.match(content, /^---\n/);
  const end = content.indexOf('\n---\n', 4);
  assert.notEqual(end, -1);
  return content
    .slice(4, end)
    .split('\n')
    .filter((line) => line.length > 0)
    .map((line) => line.split(':')[0]);
}

test('opencode install writes the canonical layout into the target', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'opencode'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.ok(fs.existsSync(path.join(tmp, 'AGENTS.md')));
  assert.ok(fs.existsSync(path.join(tmp, '.opencode', 'skills', 'axion-testing', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(tmp, '.opencode', 'commands', 'speckit.plan.md')));
  assert.ok(fs.existsSync(path.join(tmp, '.specify', 'init-options.json')));
  assert.ok(fs.existsSync(path.join(tmp, '.audits', 'README.md')));
  assert.equal(
    readIfExists(path.join(tmp, 'AGENTS.md')),
    fs.readFileSync(path.join(REPO_ROOT, 'AGENTS.md'), 'utf8'),
  );
});

test('claude install writes CLAUDE.md and the .claude layout, not .opencode', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'claude'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.equal(readIfExists(path.join(tmp, 'CLAUDE.md')), '@AGENTS.md\n');
  assert.ok(fs.existsSync(path.join(tmp, '.claude', 'skills', 'axion-testing', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(tmp, '.claude', 'commands', 'speckit.plan.md')));
  assert.ok(fs.existsSync(path.join(tmp, 'AGENTS.md')));
  assert.equal(fs.existsSync(path.join(tmp, '.opencode')), false);
});

test('codex install writes .agents/skills and converts commands to skills', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'codex'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.ok(fs.existsSync(path.join(tmp, '.agents', 'skills', 'axion-testing', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(tmp, '.specify', 'init-options.json')));

  const skill = readIfExists(path.join(tmp, '.agents', 'skills', 'speckit-plan', 'SKILL.md'));
  assert.ok(skill);
  assert.deepEqual(frontmatterKeys(skill), ['name', 'description']);
  assert.match(skill, /^name: speckit-plan$/m);
  assert.ok(skill.includes('$ARGUMENTS'));
  assert.equal(fs.existsSync(path.join(tmp, '.codex')), false);
});

test('cursor install writes commands and converted skills, without legacy files', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'cursor'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'skills', 'axion-testing', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(tmp, '.cursor', 'commands', 'speckit.plan.md')));

  const skill = readIfExists(path.join(tmp, '.cursor', 'skills', 'speckit-plan', 'SKILL.md'));
  assert.ok(skill);
  assert.deepEqual(frontmatterKeys(skill), ['name', 'description', 'disable-model-invocation']);
  assert.match(skill, /^name: speckit-plan$/m);
  assert.match(skill, /^disable-model-invocation: true$/m);
  assert.ok(skill.includes('$ARGUMENTS'));
  assert.equal(fs.existsSync(path.join(tmp, '.cursorrules')), false);
  assert.equal(fs.existsSync(path.join(tmp, '.cursor', 'rules')), false);
});

test('all install produces the union and writes shared payload once', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'all'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  for (const rel of [
    '.opencode/skills/axion-testing/SKILL.md',
    '.claude/skills/axion-testing/SKILL.md',
    '.agents/skills/axion-testing/SKILL.md',
    '.cursor/skills/axion-testing/SKILL.md',
    '.claude/commands/speckit.plan.md',
    '.cursor/commands/speckit.plan.md',
    '.agents/skills/speckit-plan/SKILL.md',
    '.cursor/skills/speckit-plan/SKILL.md',
    'CLAUDE.md',
    'AGENTS.md',
    '.specify/init-options.json',
    '.audits/README.md',
  ]) {
    assert.ok(fs.existsSync(path.join(tmp, ...rel.split('/'))), rel);
  }

  const agentsWrites = res.stdout.split('\n').filter((line) => /^(write|overwrite) AGENTS\.md$/.test(line));
  assert.equal(agentsWrites.length, 1);
  assert.match(res.stdout, /Agents: all/);
});

test('existing destination is skipped without --force', (t) => {
  const tmp = makeTemp(t);
  const agentsPath = path.join(tmp, 'AGENTS.md');
  fs.writeFileSync(agentsPath, 'PREEXISTING\n');

  const res = runCli(['init', '--agent', 'opencode'], { cwd: tmp });
  assert.equal(res.status, 0, res.stderr);
  assert.equal(readIfExists(agentsPath), 'PREEXISTING\n');
  assert.match(res.stdout, /^skip AGENTS\.md$/m);
});

test('existing destination is overwritten with --force', (t) => {
  const tmp = makeTemp(t);
  const agentsPath = path.join(tmp, 'AGENTS.md');
  fs.writeFileSync(agentsPath, 'PREEXISTING\n');

  const res = runCli(['init', '--agent', 'opencode', '--force'], { cwd: tmp });
  assert.equal(res.status, 0, res.stderr);
  assert.equal(readIfExists(agentsPath), fs.readFileSync(path.join(REPO_ROOT, 'AGENTS.md'), 'utf8'));
  assert.match(res.stdout, /^overwrite AGENTS\.md$/m);
});

test('traversal --name exits non-zero without a stack trace or outside writes', (t) => {
  const tmp = makeTemp(t);
  const base = path.join(tmp, 'workspace');
  fs.mkdirSync(base);

  const res = runCli(['init', '--agent', 'opencode', '--name', '../escape'], { cwd: base });
  assert.notEqual(res.status, 0);
  assert.doesNotMatch(res.stdout + res.stderr, /\n\s+at\s+\S+:\d+:\d+/);
  assert.equal(fs.existsSync(path.join(tmp, 'escape')), false);
  assert.equal(fs.existsSync(path.join(base, 'AGENTS.md')), false);
});

test('dry-run writes no files and prints planned write lines', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'opencode', '--dry-run'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /^write AGENTS\.md$/m);
  assert.match(res.stdout, /^write \.opencode\/skills\/axion-testing\/SKILL\.md$/m);
  assert.deepEqual(fs.readdirSync(tmp), []);
});

test('unknown agent exits non-zero with a usage hint and no writes', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'bogus'], { cwd: tmp });

  assert.notEqual(res.status, 0);
  const output = res.stdout + res.stderr;
  assert.match(output, /--agent/);
  assert.match(output, /opencode\|claude\|codex\|cursor\|all/);
  assert.deepEqual(fs.readdirSync(tmp), []);
});

test('--help exits successfully and prints usage', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['--help'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /^Usage: axion-dev init --agent /m);
  assert.match(res.stdout, /--dry-run/);
});

test('--version exits successfully and prints the version', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['--version'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /^0\.1\.0$/m);
});

test('--name creates a new target directory', (t) => {
  const tmp = makeTemp(t);
  const res = runCli(['init', '--agent', 'opencode', '--name', 'new-project'], { cwd: tmp });

  assert.equal(res.status, 0, res.stderr);
  assert.ok(fs.existsSync(path.join(tmp, 'new-project', 'AGENTS.md')));
  assert.ok(fs.existsSync(path.join(tmp, 'new-project', '.opencode', 'commands', 'speckit.plan.md')));
});

test('a junction inside the target cannot redirect writes outside', (t) => {
  const tmp = makeTemp(t);
  const target = path.join(tmp, 'target');
  const outside = path.join(tmp, 'outside');
  const link = path.join(target, '.specify');
  fs.mkdirSync(target);
  fs.mkdirSync(outside);
  fs.symlinkSync(outside, link, process.platform === 'win32' ? 'junction' : 'dir');
  t.after(() => {
    try {
      fs.unlinkSync(link);
    } catch {
      // Link is already gone after the temp directory cleanup.
    }
  });

  const res = runCli(['init', '--agent', 'opencode', '--force'], { cwd: target });
  assert.notEqual(res.status, 0);
  assert.doesNotMatch(res.stdout + res.stderr, /\n\s+at\s+\S+:\d+:\d+/);
  assert.deepEqual(fs.readdirSync(outside), []);
  assert.equal(fs.existsSync(path.join(target, 'AGENTS.md')), false);
});
