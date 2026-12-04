'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { SOURCE_ROOT, assertInside, listFilesRecursive } = require('./paths');

const ALL_AGENTS = ['opencode', 'claude', 'codex', 'cursor'];
const COMMANDS_DIR = path.join(SOURCE_ROOT, '.opencode', 'commands');
const SKILLS_DIR = path.join(SOURCE_ROOT, '.opencode', 'skills');

function skillNameForCommand(filename) {
  return filename.replace(/\.md$/, '').replace(/\./g, '-');
}

function parseCommand(abs) {
  const raw = fs.readFileSync(abs, 'utf8');
  let description = '';
  let body = raw;

  if (raw.startsWith('---\n')) {
    const end = raw.indexOf('\n---\n', 4);
    if (end !== -1) {
      const frontmatter = raw.slice(4, end);
      body = raw.slice(end + 5);
      const match = frontmatter.match(/^description:[ \t]*(.*)$/m);
      if (match) {
        description = match[1].trim();
      }
    }
  }

  if (!description) {
    const stem = skillNameForCommand(path.basename(abs)).replace(/^speckit-/, '');
    description = `Run the ${stem} spec workflow.`;
  }

  return { description, body };
}

function buildSkill(name, description, body, extraLines) {
  const lines = ['---', `name: ${name}`, `description: ${JSON.stringify(description)}`];
  if (extraLines) {
    lines.push(...extraLines);
  }
  lines.push('---');
  return `${lines.join('\n')}\n${body}`;
}

function buildPlan({ target, canonicalTarget, agent }) {
  const ops = [];
  const seen = new Set();

  function addFile(rel, source) {
    assertInside(canonicalTarget, path.join(target, ...rel.split('/')));
    if (seen.has(rel)) {
      return;
    }
    seen.add(rel);
    ops.push({ rel, source });
  }

  function addContent(rel, content) {
    assertInside(canonicalTarget, path.join(target, ...rel.split('/')));
    if (seen.has(rel)) {
      return;
    }
    seen.add(rel);
    ops.push({ rel, content });
  }

  function copyTree(sourceDir, destPrefix) {
    for (const file of listFilesRecursive(sourceDir)) {
      addFile(`${destPrefix}/${file.rel}`, file.abs);
    }
  }

  function convertCommands(destPrefix, extraLines) {
    const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    const ids = new Set();
    for (const entry of fs.readdirSync(COMMANDS_DIR, { withFileTypes: true }).sort(byName)) {
      if (!entry.isFile() || !entry.name.endsWith('.md')) {
        continue;
      }
      const { description, body } = parseCommand(path.join(COMMANDS_DIR, entry.name));
      const name = skillNameForCommand(entry.name);
      if (ids.has(name)) {
        throw new Error(`Duplicate command skill id "${name}" from ${entry.name}.`);
      }
      ids.add(name);
      addContent(`${destPrefix}/${name}/SKILL.md`, buildSkill(name, description, body, extraLines));
    }
  }

  addFile('AGENTS.md', path.join(SOURCE_ROOT, 'AGENTS.md'));
  copyTree(path.join(SOURCE_ROOT, '.specify'), '.specify');
  copyTree(path.join(SOURCE_ROOT, '.audits'), '.audits');

  const agents = agent === 'all' ? ALL_AGENTS : [agent];

  for (const selected of agents) {
    if (selected === 'opencode') {
      copyTree(SKILLS_DIR, '.opencode/skills');
      copyTree(COMMANDS_DIR, '.opencode/commands');
    } else if (selected === 'claude') {
      copyTree(SKILLS_DIR, '.claude/skills');
      copyTree(COMMANDS_DIR, '.claude/commands');
      addContent('CLAUDE.md', '@AGENTS.md\n');
    } else if (selected === 'codex') {
      copyTree(SKILLS_DIR, '.agents/skills');
      convertCommands('.agents/skills');
    } else if (selected === 'cursor') {
      copyTree(SKILLS_DIR, '.cursor/skills');
      copyTree(COMMANDS_DIR, '.cursor/commands');
      convertCommands('.cursor/skills', ['disable-model-invocation: true']);
    }
  }

  return ops;
}

module.exports = { buildPlan };
