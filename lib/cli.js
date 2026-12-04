'use strict';

const { resolveTarget, canonicalize } = require('./paths');
const { buildPlan } = require('./plan');
const { install } = require('./install');

const AGENTS = ['opencode', 'claude', 'codex', 'cursor', 'all'];
const AGENT_LIST = 'opencode|claude|codex|cursor|all';
const USAGE_LINE = `Usage: axion-dev init --agent <${AGENT_LIST}> [options]`;
const HELP = [
  USAGE_LINE,
  '',
  'Install the canonical boilerplate into the current directory, translated to the target agent.',
  '',
  'Options:',
  '  --agent <name>   Target agent layout (required)',
  '  --name <dir>     Install into a new directory <dir> instead of the current one',
  '  --force          Overwrite existing files',
  '  --dry-run        Print the plan without writing anything',
  '  -h, --help       Show this help',
  '  -v, --version    Show the version',
].join('\n');
const VERSION = require('../package.json').version;

function parseArgs(argv) {
  const opts = {
    agent: undefined,
    name: undefined,
    force: false,
    dryRun: false,
    help: false,
    version: false,
  };
  const positional = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--agent' || arg === '--name') {
      if (i + 1 >= argv.length) {
        throw new Error(`${arg} requires a value. ${USAGE_LINE}`);
      }
      opts[arg.slice(2)] = argv[i + 1];
      i += 1;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--version' || arg === '-v') {
      opts.version = true;
    } else if (!arg.startsWith('-')) {
      positional.push(arg);
    } else {
      throw new Error(`Unknown argument "${arg}". ${USAGE_LINE}`);
    }
  }

  return { opts, positional };
}

function main(argv, context = {}) {
  const {
    cwd = process.cwd(),
    log = (message) => console.log(message),
    error = (message) => console.error(message),
  } = context;

  try {
    const { opts, positional } = parseArgs(argv);

    if (opts.help) {
      log(HELP);
      return 0;
    }
    if (opts.version) {
      log(VERSION);
      return 0;
    }
    if (!positional.includes('init')) {
      error(`Error: expected the "init" command. ${USAGE_LINE}`);
      return 1;
    }
    if (opts.agent === undefined) {
      error(`Error: --agent is required. ${USAGE_LINE}`);
      return 1;
    }
    if (!AGENTS.includes(opts.agent)) {
      error(`Error: unknown agent "${opts.agent}". ${USAGE_LINE}`);
      return 1;
    }

    const target = resolveTarget(cwd, opts.name);
    const canonicalTarget = canonicalize(target);
    const ops = buildPlan({ target, canonicalTarget, agent: opts.agent });
    const counts = install(ops, target, canonicalTarget, { force: opts.force, dryRun: opts.dryRun, log });

    if (opts.dryRun) {
      log(`Planned: write=${counts.written}, overwrite=${counts.overwritten}, skip=${counts.skipped}`);
      log('Dry run: no files were written.');
    } else {
      log(`Written: ${counts.written}, overwritten: ${counts.overwritten}, skipped: ${counts.skipped}`);
    }
    log(`Target: ${target}`);
    log(`Agents: ${opts.agent}`);
    return 0;
  } catch (err) {
    error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
}

module.exports = { main };
