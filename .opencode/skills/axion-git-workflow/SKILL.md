---
name: axion-git-workflow
description: Keep branches, commits, pull requests, and releases reviewable and reversible — inspect the working tree, split changes into atomic commits, name branches, write Conventional Commits, pass a validation gate, open a review-ready PR, merge safely, and cut SemVer releases with a rollback plan. Use this whenever the user asks to "commit this", "make a branch", "open a PR", "write a commit message", "squash my commits", "clean up the history", "review my diff", "prepare a release", "bump the version", "tag this", "write a changelog", "do a git audit", or mentions branching strategy, Conventional Commits, SemVer, merge policy, hotfixes, or release readiness.
---

# Git workflow

A change history is an interface. Every branch, commit, PR, and tag should let a
reviewer understand *what* changed and *why*, and let anyone undo it cleanly.

## Start by reading the tree

Never act on assumptions about the working tree.

- Run `git status`, `git diff`, and `git diff --staged` before staging or
  committing. Read the actual hunks, not just the file list.
- Treat uncommitted changes as the user's work in progress. They may be
  mid-refactor or experimenting. Do not discard, revert, stash, reset, checkout,
  or clean anything to make the tree tidy.
- Do not stage or commit unless the user asks, and then only the changes in
  scope. Note pre-existing edits so they are not mistaken for your work.

## Split into atomic commits

- One commit = one coherent, reversible change that builds and passes on its own.
- Group by intent: one bug fix, one feature slice, one rename, one dependency
  bump, one docs update. A refactor and a behaviour change are *separate* commits.
- Use `git add -p` (or per-path adds) to stage hunks deliberately. Verify with
  `git diff --staged` after each add.
- Generated files, lockfile churn, and formatting-only diffs stay in their own
  commit.
- If a commit would need "and" to describe it, it is two commits.

## Branch naming

Branch from the latest trunk (`main`/`master`/`develop` per repo policy) and
never commit directly to a protected branch. Types: `feat/`, `fix/`, `chore/`,
`refactor/`, `docs/`, `test/` — lowercase kebab-case, short, with the ticket id
when one exists.

```text
feat/checkout-retry
fix/login-timeout-482
refactor/split-billing
test/parser-edge-cases
```

- Fetch and rebase onto the current trunk first; a stale base is a conflict.
- One branch per PR. Do not stack unrelated work on a long-lived branch.

## Commit messages (Conventional Commits)

```text
type(scope): imperative summary under 72 chars

Why the change is needed, what it affects, and anything a reviewer must
know that is not obvious from the diff.

Refs: #482
BREAKING CHANGE: <what breaks and the migration path>
```

- `type` ∈ `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `perf`, `build`,
  `ci`, `style`, `revert`; `scope` is the area, optional but useful.
- Summary in the imperative mood ("add", "fix", "remove"), no trailing period.
- Body explains **why**, not a restatement of the diff.
- Footer references issues/tickets; `BREAKING CHANGE:` flags a major version.
- Never include secrets, tokens, credentials, `.env` content, build artifacts,
  or editor/OS noise. Add them to `.gitignore` instead.

## Validation gate before a PR

Do not open a PR on a red build. Run and record the exact commands and results:

- [ ] `<test command>` — full suite passes.
- [ ] `<lint command>` — no new warnings or errors.
- [ ] `<typecheck command>` — clean.
- [ ] `<build command>` — succeeds.
- [ ] No secrets or debug leftovers (`console.log`, `print`, breakpoints, TODOs).
- [ ] Diff is scoped to the stated change.

If a check cannot run in this environment, say so explicitly. Never imply it
passed.

## Pull request

The PR body is the reviewer's map:

- **What and why** — the problem and the chosen approach, in a few lines.
- **Changes** — the notable files/areas, grouped, not a file dump.
- **Test evidence** — commands run and their results; link CI.
- **Risk and rollback** — what could break, how to revert safely.
- **Screenshots/recordings** for any UI change, before and after.
- **Linked issue** and follow-ups deliberately left out.

Keep the diff reviewable; split unrelated concerns. A PR nobody can review
will not be reviewed.

## Review, CI, and merge

- Address every blocking comment. Reply to the rest; resolve threads only when
  the concern is actually handled.
- Do not bypass required checks, CODEOWNERS, or branch protection. Do not disable
  a failing test to go green.
- Avoid force-pushing shared branches; it rewrites others' base. Force-push only
  your own PR branch, and only when policy allows.
- Merge per repo policy (squash, rebase, merge commit). Do not mix strategies.
- After merge: delete the branch, sync local trunk, and `git fetch --prune` to
  drop stale remote refs.

## Releases and hotfixes

- Version with **SemVer**: breaking → major, feature → minor, fix → patch.
- Keep a changelog of user-visible changes, grouped by type, with links.
- Tag the merged commit with an **annotated** tag (`git tag -a vX.Y.Z -m "..."`)
  and write release notes.
- Every release states a rollback plan: previous tag, data implications, owner.
- Cut hotfixes from the release tag, not trunk; fix forward, then merge back.

## Never

- Never rewrite shared history (`rebase`/`amend`/`force-push` on a shared branch).
- Never commit secrets or credentials, even "temporarily"; never commit, stage,
  tag, or push unless asked; never discard user work to get a clean tree.

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|---|---|---|
| One giant "misc" commit | Unreviewable, unrevertable | Split by intent |
| Message restating the diff | Adds no information | Explain the why |
| Pushing broken code | Blocks others, breaks trunk | Run the gate first |
| Refactor + behaviour change together | Impossible to review safely | Two commits, two PRs |
| Tagging without a changelog | Users cannot know what changed | Changelog + release notes |
| Force-push to shared branch | Rewrites others' base | New commit, or coordinate |

## Audit output

For a release-readiness or history audit, write one report to
`.audits/delivery/<YYYY-MM-DD>-<scope>.md` and follow the shared contract in
[`../references/audit-output.md`](../references/audit-output.md). Use scope
`repo` for a full-history pass, cite `path:line` or the commit SHA, label each
finding `CRITICAL` | `HIGH` | `MEDIUM` | `LOW`, and mark the run `partial` if any
follow-up is unrun.

## Output format

Report: branch name, the commits created (one line each), the exact validation
commands and results, and whether anything was pushed or left local. If the
working tree contained unrelated changes, list them as untouched.
