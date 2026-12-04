# Lint rule and ratchet

Ban new prose comments. Lower the existing ones over time. Never land a
big-bang gate on a codebase that still has comments — it gets disabled, or the
whole team learns to ignore lint.

## The budget file

`.comment-budget.json` at the repo root, one entry per file that still has
prose comments. It is a lockfile: reviewed, merged carefully, never raised.

```json
{
  "version": 1,
  "adopted": false,
  "updated": "2026-12-01",
  "files": {
    "src/config.py": 12,
    "src/db.py": 0,
    "src/components/form.tsx": 30
  }
}
```

| State | Meaning |
|---|---|
| entry `n` | the file may keep at most `n` prose comment lines |
| entry `0` | the file is clean and must stay clean |
| entry absent, `adopted: false` | not swept yet — reported, not failed |
| entry absent, `adopted: true` | a new file → budget `0` |
| count above entry | **fail**: delete comments or lower the budget |
| count below entry | warning: lower the entry in this PR |
| file gone | warning: remove the entry |

Only prose counts. Directives, licence headers, shebangs, doc blocks and
docstrings are reported separately (see `taxonomy.md`).

## Commands

```bash
S=.opencode/skills/axion-comment-cleanup/scripts/comment_audit.py

python $S --paths src --md          # summary by area
python $S --paths src --list        # file:line:text working sheet
python $S --paths src --json        # machine-readable
python $S --paths src --update      # freeze or lower (never raises)
python $S --paths src --update --adopt   # new files must be 0
python $S --paths src --check       # gate: exit 1 on growth
```

`--update` refuses to add a new commented file once the repo is adopted, and
refuses to raise an existing entry. That refusal is the ratchet; do not
hand-edit around it.

## Enforcement — test-based gate

When the project has a test runner but no CI job for this yet, the cheapest gate
is a test. Add `tests/test_comment_budget.py`:

```python
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / ".opencode/skills/axion-comment-cleanup/scripts/comment_audit.py"


def test_comment_budget_does_not_grow():
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--root", str(ROOT),
         "--paths", "src", "--check"],
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stdout + result.stderr
```

Caveats worth knowing:

- Exact TS/JS counting needs `node` + the project's `eslint`; where those are
  absent the script falls back to an approximate scanner. Run the gate where the
  count was frozen (host or the JS job), or freeze with the same command that
  gates.
- If you prefer tests not to depend on `.opencode/`, copy
  `comment_audit.py` + `count_comments.mjs` to `tools/comments/` and point both
  the test and the docs there. One copy, not two.
- Do not add a new dependency for this. `tokenize` and the installed ESLint are
  enough; `ruff` has no "no comments" rule (`ERA001` only catches commented-out
  code).

## Enforcement — TypeScript / JavaScript

A local flat-config rule reads the same budget, so `npm run lint` enforces the
ratchet per file. No new dependency, no generated config. Append to the
project's `eslint.config.mjs`:

```js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const BUDGET = JSON.parse(
  fs.readFileSync(path.join(ROOT, ".comment-budget.json"), "utf8"),
);

const DIRECTIVE =
  /^(eslint|@ts-|prettier-ignore|istanbul|c8\b|vitest|biome-ignore|tslint|sourceMappingURL|!|-\*-)/i;
const LICENCE = /(copyright|licen[cs]e|spdx-license)/i;

const noProseComments = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      over:
        "Comment budget exceeded: {{count}} prose comment lines > {{allowed}}. " +
        "Delete comments or lower .comment-budget.json.",
    },
  },
  create(context) {
    const source = context.sourceCode ?? context.getSourceCode();
    const filename = context.filename ?? context.getFilename();
    const rel = path.relative(ROOT, filename).split(path.sep).join("/");
    const allowed = BUDGET.files[rel] ?? (BUDGET.adopted ? 0 : Infinity);
    return {
      Program() {
        const lines = source
          .getAllComments()
          .filter((c) => {
            const text = c.value.trim();
            if (c.type === "Shebang") return false;
            if (DIRECTIVE.test(text)) return false;
            if (c.type === "Block" && c.value.trimStart().startsWith("*")) return false;
            if (c.loc.start.line <= 5 && LICENCE.test(text)) return false;
            return true;
          })
          .reduce((n, c) => n + (c.loc.end.line - c.loc.start.line + 1), 0);
        if (lines > allowed) {
          context.report({
            loc: { line: 1, column: 0 },
            messageId: "over",
            data: { count: lines, allowed },
          });
        }
      },
    };
  },
};

export default defineConfig([
  // ...existing config...
  {
    files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
    plugins: { local: { rules: { "no-prose-comments": noProseComments } } },
    rules: { "local/no-prose-comments": "error" },
  },
  globalIgnores([
    "dist/**",
    "build/**",
    "coverage/**",
    "**/*.config.{js,mjs,ts}",
  ]),
]);
```

Notes:

- `getAllComments()` is exact for JSX, strings, template literals and regexes;
  this is why the rule is better than a line scanner.
- Ignore the lint config itself and any `*.config.*` — otherwise the rule's own
  comments trip it.
- Keep test-structure labels (`// Given`, `// Execution`, `// Assertion`) in
  tests while the project's test convention mandates them. They stay in the
  budget; the ratchet will ask about them later, deliberately.
- When the rule reports one violation per file, that is intended: the message
  carries the count and the budget.

## CI gate

Add the gate where the suite runs. For GitHub Actions:

```yaml
- name: Comment budget
  run: python .opencode/skills/axion-comment-cleanup/scripts/comment_audit.py --paths src --check
- name: JS lint
  run: npm run lint
```

Pre-commit, if the team uses it:

```yaml
- repo: local
  hooks:
    - id: comment-budget
      name: comment budget
      entry: python .opencode/skills/axion-comment-cleanup/scripts/comment_audit.py --paths src --check
      language: system
      pass_filenames: false
```

## Rollout order

1. **Sweep one area** and delete what is plainly tautological or stale.
2. **Freeze the whole repo** (`--update` on every path) so no file is
   unbudgeted. The first budget is the honest baseline, not a target.
3. **Gate growth** (`--check`) in the test suite / CI.
4. **Adopt** (`--update --adopt`) only when every existing file has an entry and
   the check is green. From here, a new file with a comment fails.
5. **Lower** the budget in the same PR as each sweep. Never in a follow-up "I'll
   get to it" PR.
6. **Flip to strict** when every entry is `0`: delete the per-file logic, keep a
   plain "no prose comments" rule, keep the empty budget file as a tombstone.

## Ratchet hygiene

- Treat the budget like a lockfile: merge conflicts are resolved by taking the
  **lower** count per file, then re-running `--check`.
- A rename needs a manual key move in the budget (old key deleted, new key set
  to the current count). `--update` will refuse the new key once adopted.
- Exclude generated and vendored paths in the script's `--exclude` rather than
  giving them budgets.
- A budget that never moves is a dead ratchet. If two sweeps in a row lower
  nothing, the gate is being ignored — check that it actually runs.
- Do not add inline waivers (`// comment-budget-ignore`). The budget file is the
  only waiver, and it is visible in review.

## Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Gate fails only in Docker | no `node`/ESLint in the container → approximate count | run the gate where the budget was frozen, or install node in that job |
| Counts jump after a formatter run | block comments reflowed | re-run `--update` in the formatter's PR; it can only lower or freeze |
| New file passes with comments | repo not adopted yet | finish step 4 |
| Budget grows in review | someone hand-edited it | reject; `--update` is the only writer |
| ADR/issue churn | comments deleted before capture | reorder: capture, then delete |

## Measuring the shed

```bash
python $S --paths . --md > /tmp/before.md      # before
# ... sweep ...
python $S --paths . --md > /tmp/after.md       # after
git diff --shortstat
```

Report three numbers, separately:

- **source lines removed** — comment lines deleted from code files,
- **docs lines added** — ADR/debt entries created,
- **net** — the difference, which is usually much smaller than the headline.

Never present the pre-sweep comment total as "lines saved". It is the upper
bound, not the result.
