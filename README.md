# axion-dev

axion-dev is a starter kit that installs a reusable set of AI coding-agent instructions into a project with one command. It solves the repeated work of copying skills, commands, spec templates and audit rules into every new repo. It is for developers who want their coding agent to follow the same working agreements across OpenCode, Claude Code, Codex and Cursor.

## Quickstart

Run the command from the directory you want to set up. Pick the agent that matches your tool:

```sh
npx axion-dev init --agent opencode
npx axion-dev init --agent claude
npx axion-dev init --agent codex
npx axion-dev init --agent cursor
npx axion-dev init --agent all
```

Flags, these are the whole configuration surface:

| Flag | Effect |
|---|---|
| `--name <dir>` | Create a new directory `<dir>` instead of installing into the current one. |
| `--force` | Overwrite existing files. |
| `--dry-run` | Print the plan without writing anything. |
| `--help`, `-h` | Show CLI help. |
| `--version`, `-v` | Show the version. |

Before the package is published, or if npm has no copy, install straight from the GitHub repo. This form needs `git` on your PATH:

```sh
npx --yes github:aobalitaan/axion-dev init --agent opencode
```

`npm login` is required only to publish the package, not to consume it through the GitHub form.

## Install with any other agent

If your agent is not one of the four curated options, paste the following into a new chat.

> If this project does not already contain `AGENTS.md`, `skills/` and `commands/`, clone `https://github.com/aobalitaan/axion-dev.git` into a temporary directory and work from that copy.
> Read `AGENTS.md` and every file under `skills/` and `commands/`. These are the canonical boilerplate instructions. Map them into my agent's project-local configuration: put each skill in its own subfolder with `SKILL.md`, `references/` and `scripts/` intact; put each command in my slash-command or command-skill directory; put the content of `AGENTS.md` in my root instruction file. Do not overwrite existing files without asking me first. Use only conventions you can verify from my agent's current configuration or official docs; ask me if you are unsure. Report the exact files you created or skipped and the convention you followed.

## Prerequisites

- Node.js 18 or newer
- npm (ships with Node.js)
- git, only for the `github:aobalitaan/axion-dev` form

## What is installed

The canonical source directories shipped with this repo are always installed:

| Source directory | What it holds |
|---|---|
| `skills` | 14 `axion-*` skills, their references and shared contracts |
| `commands` | 10 commands: 9 `speckit.*` commands plus `axion.adopt` |
| `.specify` | Templates, scripts, manifests and the workflow registry |
| `.audits` | Audit path convention and report contract |
| `AGENTS.md` | Repo-level agent instructions template |

Agent-specific instruction files go to each agent's own config location. Exact target paths depend on the installer version, so see the installer's `--dry-run` output for the exact file list.

| Agent | Target paths |
|---|---|
| opencode | `AGENTS.md`, `.specify/**`, `.audits/**`, `.opencode/skills/**`, `.opencode/commands/**` |
| claude | `AGENTS.md`, `.specify/**`, `.audits/**`, `.claude/skills/**`, `.claude/commands/**`, `CLAUDE.md` |
| codex | `AGENTS.md`, `.specify/**`, `.audits/**`, `.agents/skills/**` (skills copied verbatim, commands converted to `speckit-*` skills) |
| cursor | `AGENTS.md`, `.specify/**`, `.audits/**`, `.cursor/skills/**`, `.cursor/commands/**`, with commands also converted to `speckit-*` skills |
| all | Union of the four layouts above; shared files (`AGENTS.md`, `.specify/**`, `.audits/**`) written once |

## Contents overview

- 14 `axion-*` skills covering design principles, refactoring, testing, security, comment cleanup, ORM and data mapping, UI design, code review, bug fixing, API design, docs, git workflow, observability and `axion-speckit-adopt` for adopting existing projects. See [skills/README.md](skills/README.md).
- 9 `speckit.*` commands: `constitution`, `specify`, `clarify`, `plan`, `tasks`, `analyze`, `checklist`, `implement`, `converge`. `axion.adopt` ships alongside them for adopting existing projects.
- `.specify` templates and scripts, including [spec-template.md](.specify/templates/spec-template.md) and [create-new-feature.sh](.specify/scripts/bash/create-new-feature.sh).
- `.audits` contract with a fixed path convention and severity and status rules. See [.audits/README.md](.audits/README.md).

## Configuration

There are no environment variables. The flags in the Quickstart section are the configuration surface.

## Testing

The test suite uses Node's built-in `node:test` runner. The intended command is:

```sh
npm test
```

Running `npm test` executes the suite with Node's built-in test runner, and all tests pass.

## Adopting the boilerplate

`AGENTS.md` is a template. After installing, fill in its **Project map** and **Commands** sections with your project's real paths and commands, and delete any section that does not apply. Keep the content under `skills/`, `commands/`, `.specify/` and `.audits/` in sync when you change your agent setup. For a project that already has axion but no Spec Kit, run `/axion.adopt`. It establishes the constitution and fills in `AGENTS.md` without overwriting existing work.

## Third-party notices

Third-party sources and their licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `ENEEDAUTH` when publishing | Not logged in to npm. | Run `npm login`, then publish. Consuming the package does not need login. |
| `npx` cannot find `axion-dev` | The package is not published yet. | Use `npx --yes github:aobalitaan/axion-dev init --agent opencode` (needs `git`). |
| The installer reports existing files | Target files are already present. | Run with `--dry-run` to see the plan, then `--force` to overwrite. |

## License

MIT. See [LICENSE](LICENSE).
