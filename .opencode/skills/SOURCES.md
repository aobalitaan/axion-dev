# Skills — sources

Provenance for the skills in `.opencode/skills/`. Most are locally written; the visual-design references are adapted from the upstream projects listed below. External standards are named for attribution, but no third-party skill text was copied.

## Locally written skills

| Skill | Origin | Guidance drawn from |
|---|---|---|
| `axion-design-principles/` | Local | Standard software-design material: SOLID, YAGNI, KISS, DRY, the Rule of Three, and the Gang-of-Four pattern catalog. Examples are written from first principles, not copied from any single source. |
| `axion-code-refactor/` | Local | Merges the former targeted refactoring workflow and whole-repo audit workflow into one dual-mode skill: behaviour-preserving extract, split, move and rename, seams and in-place tightening, plus the parallel auditors → disjoint-file executors → independent evaluators pass. Its two token-discipline sections are distilled from public ideas: terse, no-filler replies (“caveman” style) and the smallest complete change with a YAGNI ladder (“ponytail” style; https://github.com/DietrichGebert/ponytail, MIT). No copied text. |
| `axion-testing/` | Local | General test-pyramid and TDD practice — RED → GREEN → REFACTOR, unit/integration/behavioural layers, deterministic and isolated cases. |
| `axion-security-review/` | Local (+ `references/checklist.md`) | Conceptual OWASP API-security categories only; the checklist text is locally written, not copied. |
| `axion-comment-cleanup/` | Local | Original comment-hygiene workflow text: four-class triage, capture-before-delete, the code → test → docstring → ADR promotion ladder, a measured shed, and a per-file comment budget. The two scripts are original and dependency-free (stdlib `tokenize`; the project's own linter for JS/TS). |
| `axion-orm-data/` | Local | Standard ORM concepts across Active Record / Data Mapper, Unit of Work and identity map, loading strategies and N+1, transactions and migrations, mapped to Hibernate/MyBatis, SQLAlchemy, Prisma, TypeORM and Drizzle. |
| `axion-ui-design/` | Local (+ adapted references) | Original visual-design direction, typography and UI-copy guidance; the palette and design-system references are adapted from the upstream projects listed below. |
| `axion-code-review/` | Local | Original text. Distilled ideas: severity-ranked diff/PR review from khasky/awesome-agent-skills `awesome-code-review` + `awesome-code-review-feedback` (MIT; https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-code-review, https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-code-review-feedback) and evidence-first, recommend-then-fix review from dennisrongo/claude-skills `code-review` (https://github.com/dennisrongo/claude-skills). No text copied. |
| `axion-bug-fix/` | Local | Original text. Distilled ideas: reproduction and root-cause discipline from khasky/awesome-agent-skills `awesome-bug-fix` + `awesome-root-cause` (MIT; https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-bug-fix, https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-root-cause) and systematic-debugging as indexed in karanb192/awesome-claude-skills (MIT; https://github.com/karanb192/awesome-claude-skills; that entry points to obra/superpowers). No text copied. |
| `axion-api-design/` | Local | Original text. Distilled ideas: API contract, pagination and versioning practice from khasky/awesome-agent-skills `awesome-api-design` + `awesome-error-standards` (MIT; https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-api-design, https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-error-standards). No text copied. |
| `axion-docs/` | Local | Original text. Distilled ideas: design-doc and code-documentation practice from khasky/awesome-agent-skills `awesome-design-doc` + `awesome-code-docs` (MIT; https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-design-doc, https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-code-docs). No text copied. |
| `axion-git-workflow/` | Local | Original text. Distilled ideas: branching, commit, PR and release patterns from netresearch/git-workflow-skill (https://github.com/netresearch/git-workflow-skill; split license — code MIT, content CC-BY-SA-4.0) and qubernetic/git-workflow-agent-skill (MIT; https://github.com/qubernetic/git-workflow-agent-skill), plus the public standards Conventional Commits (https://www.conventionalcommits.org/) and Semantic Versioning (https://semver.org/). No text copied. |
| `axion-observability/` | Local | Original text. Distilled ideas: logging conventions and error-standard practice from khasky/awesome-agent-skills `awesome-logging-standards` + `awesome-error-standards` (MIT; https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-logging-standards, https://github.com/khasky/awesome-agent-skills/tree/main/skills/awesome-error-standards). No text copied. |

The shared contract in `references/parallel-subagents.md` is locally written: one narrow mission per subagent, disjoint-file executors, and an evidence-based merge.

## Visual-design references

Reference-only design guidance (Markdown files, no executable code). Upstream sources, pinned commits and licenses:

| Reference | Source | Pinned commit | License |
|---|---|---|---|
| `axion-ui-design/SKILL.md` | https://github.com/anthropics/skills/tree/main/skills/frontend-design | `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` | Apache-2.0 (`axion-ui-design/LICENSE.txt`) |
| `axion-ui-design/references/apple-design.md` + `apple/` | https://github.com/tekgnosis-net/apple-design-marketplace | `8087040eb3c5bcb7a871561de8ee637725070a40` | MIT (`axion-ui-design/references/apple/LICENSE.txt`) |
| `axion-ui-design/references/minimalist-ui.md` | Replaced with original writing on 2026-12-04; no upstream content remains. This file is no longer an adapted reference. | Historical provenance only; no pinned commit retained | Not applicable; original writing, no upstream license carried over |
| `axion-ui-design/references/premium-ui-system.md` | Replaced with original writing on 2026-12-04; no upstream content remains. This file is no longer an adapted reference. | Historical provenance only; no pinned commit retained | Not applicable; original writing, no upstream license carried over |

The Apple reference is one palette among several; there is no single default direction.

## Licensing

Locally written skills carry no third-party license. The visual-design references retain the licenses of their upstream sources as noted above; external links are for attribution only.
