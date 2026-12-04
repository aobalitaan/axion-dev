---
description: Adopt Spec Kit in an existing project that already has axion installed, establishing the constitution and reconciling missing spec state.
---

## User Input

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty).

Load the `axion-speckit-adopt` skill with the skill tool and follow its adoption
workflow.

## Scope guard

This command may create or update only setup artifacts: `AGENTS.md`,
`.specify/**`, `.audits/**` and `specs/`. It must not touch application source,
tests or deployment files, and it must ask before overwriting any existing file.

Classify any part of the user input that is unrelated to adoption as deferred.
Do not execute it. Suggest the matching command instead, such as
`/speckit.specify` for a new feature or `/speckit.constitution` for a governance
amendment.

End by producing the skill's adoption report with the sections `Existing state`,
`Created`, `Updated`, `Skipped`, `Open questions` and `Next command`.
