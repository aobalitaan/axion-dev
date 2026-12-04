---
name: axion-speckit-adopt
description: Adopt Spec Kit in an existing project that already has axion installed, establish a constitution, fill in AGENTS.md placeholders and reconcile missing spec state. Use when a project has agent instructions but no .specify/memory/constitution.md or specs/, when reconciling an existing axion install or when continuing with spec-driven work. Not for greenfield projects, which the npx installer handles.
---

# Spec Kit adoption for an existing project

This skill reconciles a project that already has axion installed but has not yet
adopted Spec Kit. It establishes the missing state without discarding work that
is already there, so the user can continue where they left off.

## When to use

- The user already has axion installed in a project, but
  `.specify/memory/constitution.md` or `specs/` is missing.
- The project needs to continue with spec-driven work under an existing agent
  setup.
- The user wants to reconcile an existing axion install with current spec and
  audit conventions.

Do not use this for greenfield projects. The `npx axion-dev init` installer
handles those.

## Preconditions

- Work in an existing project that already has agent instructions.
- Run `git status --short` first and record the baseline before making changes.
- Treat every existing file as user work. Never discard, revert or replace it to
  make the adoption tidy.

## Adoption workflow

1. **Assess state.** Check `.specify/memory/constitution.md`, `specs/`,
   `.audits/README.md`, `AGENTS.md` and the agent config dirs. Report what
   exists and what is missing. If a constitution already exists, do NOT
   overwrite it; switch to continue mode and ask what the user wants to amend.

2. **Inventory the project.** Read the manifest files that apply
   (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`), the README, CI and
   test config and the source tree. Collect the real verification commands for
   the `AGENTS.md` Commands section. Ask the user for any command you cannot
   confirm. Never invent commands.

3. **Establish the constitution.** Use `.specify/templates/constitution-template.md`
   and the `/speckit.constitution` workflow. Ask the user for principles that
   cannot be derived from code or docs. Write `.specify/memory/constitution.md`
   only if absent, with project-specific principles, not generic filler.

4. **Tailor AGENTS.md.** Replace the placeholder rows in the Project map with
   real paths, replace the `<command>` placeholders in Commands with confirmed
   commands and delete sections that do not apply. Keep every other line,
   including the delegation contract and audit contract. Ask before changing
   anything outside the Project map and Commands sections.

5. **Reconcile missing state.** Create `specs/` with a `.gitkeep` if absent.
   Ensure `.audits/README.md` exists if absent. Ensure `.specify/templates/` and
   `.specify/scripts/` exist; they normally ship with the installer. Never
   overwrite an existing file.

6. **Verify.** List created, updated and skipped files with paths. Check that
   links in `AGENTS.md` resolve. Confirm the constitution reflects the project,
   not the template defaults. Run the fast verification command only if the user
   approves.

7. **Hand off.** Tell the user to run `/speckit.specify` for the next feature.

## Rules

- Never overwrite an existing file without explicit confirmation.
- Never invent commands or paths.
- No secrets or PII in any written file.
- No destructive git, migration or infrastructure commands.
- Stop and ask when a choice is unclear.
- Write outputs to files, not only to chat.

## Output

Produce a fixed adoption report with these sections:

- `Existing state`
- `Created`
- `Updated`
- `Skipped`
- `Open questions`
- `Next command`

The shared subagent contract lives in
[`../references/parallel-subagents.md`](../references/parallel-subagents.md);
read it before delegating any part of this work.
