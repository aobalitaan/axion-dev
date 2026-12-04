# Third-party notices

This file records the provenance and license status of third-party material adapted into this boilerplate before publication at https://github.com/aobalitaan/axion-dev.git. The repository's own MIT license does not grant rights in these adapted materials; their upstream terms govern. The source of record for URLs and pinned commits is `.opencode/skills/SOURCES.md:25-34`.

Statement of provenance: `.opencode/skills/SOURCES.md:3` says "Most are locally written; the visual-design references are adapted from the upstream projects listed below." `.opencode/skills/SOURCES.md:40` says "The visual-design references retain the licenses of their upstream sources as noted above; external links are for attribution only." The adaptive scope is confirmed at `.opencode/skills/axion-ui-design/SKILL.md:11-20`, which points to three adapted references under `references/` plus this file.

## Inventory

| Adapted local material | Upstream source and pinned commit (from `SOURCES.md`) | License status | Full license text locally |
|---|---|---|---|
| `.opencode/skills/axion-ui-design/SKILL.md` | https://github.com/anthropics/skills/tree/main/skills/frontend-design at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` (`.opencode/skills/SOURCES.md:31`) | Apache-2.0 (`.opencode/skills/SOURCES.md:31`) | Yes: `.opencode/skills/axion-ui-design/LICENSE.txt:1-177` |
| `.opencode/skills/axion-ui-design/references/apple-design.md` and `references/apple/` | https://github.com/tekgnosis-net/apple-design-marketplace at `8087040eb3c5bcb7a871561de8ee637725070a40` (`.opencode/skills/SOURCES.md:32`) | MIT (`.opencode/skills/SOURCES.md:32`) | Yes: `.opencode/skills/axion-ui-design/references/apple/LICENSE.txt:1-21` |
| `.opencode/skills/axion-ui-design/references/minimalist-ui.md` | No longer adapted from an upstream source. Replaced with original writing on 2026-12-04 (`.opencode/skills/SOURCES.md:33`) | Not applicable; original writing, no upstream content remains (`.opencode/skills/SOURCES.md:33`) | Not applicable; see resolution 3 |
| `.opencode/skills/axion-ui-design/references/premium-ui-system.md` | No longer adapted from an upstream source. Replaced with original writing on 2026-12-04 (`.opencode/skills/SOURCES.md:34`) | Not applicable; original writing, no upstream content remains (`.opencode/skills/SOURCES.md:34`) | Not applicable; see resolution 4 |

## Per-item evidence and action

### 1. `SKILL.md` (Apache-2.0)

- Provenance claim, verbatim: `axion-ui-design/SKILL.md | https://github.com/anthropics/skills/tree/main/skills/frontend-design | e4bb5d960d87126ff3b3a8af1a104b7db67560ba | Apache-2.0 (axion-ui-design/LICENSE.txt)` (`.opencode/skills/SOURCES.md:31`).
- The skill itself declares `license: Complete terms in LICENSE.txt` (`.opencode/skills/axion-ui-design/SKILL.md:4`).
- Local license text is the Apache License, Version 2.0, January 2004 (`.opencode/skills/axion-ui-design/LICENSE.txt:2-4`). Its redistribution conditions require a copy of the license and retention of attribution notices (`.opencode/skills/axion-ui-design/LICENSE.txt:95-122`).
- Compliant action: retain the existing `LICENSE.txt` alongside the adapted skill and keep this attribution. Full text is already present locally, so it is not duplicated here.

### 2. `apple-design.md` and `apple/` (MIT)

- Provenance claim, verbatim: `axion-ui-design/references/apple-design.md + apple/ | https://github.com/tekgnosis-net/apple-design-marketplace | 8087040eb3c5bcb7a871561de8ee637725070a40 | MIT (axion-ui-design/references/apple/LICENSE.txt)` (`.opencode/skills/SOURCES.md:32`).
- Local license file states `MIT License` and `Copyright (c) 2026 tekgnosis-net` (`.opencode/skills/axion-ui-design/references/apple/LICENSE.txt:1-3`), and requires the copyright and permission notice in all copies or substantial portions (`.opencode/skills/axion-ui-design/references/apple/LICENSE.txt:12-13`).
- Compliant action: retain the existing license file and include the notice below. The Apple palette is one option among several, not a default (`.opencode/skills/SOURCES.md:36`).

### 3. `minimalist-ui.md` (resolved by replacement)

- Former status: adapted reference from an upstream source with no license file. That status no longer applies.
- Resolution: on 2026-12-04 the file was replaced with original writing created from general design knowledge. No upstream text, tables, or examples remain in the local file.
- The local file keeps the same path and section headings so existing links and skill pointers continue to work. Its title remains `# Protocol: Premium Utilitarian Minimalism UI Architect`.
- No upstream license claim is made for this file. It is recorded as original writing in `.opencode/skills/SOURCES.md:33`.

### 4. `premium-ui-system.md` (resolved by replacement)

- Former status: adapted reference whose upstream README claimed MIT without shipping a license file or copyright notice. That status no longer applies.
- Resolution: on 2026-12-04 the file was replaced with original writing created from general design knowledge. No upstream text, tables, or examples remain in the local file.
- The local file keeps the same path and section headings so existing links and skill pointers continue to work. Its title remains `# Premium UI System`.
- No upstream license claim is made for this file. It is recorded as original writing in `.opencode/skills/SOURCES.md:34`.

## Verbatim license text

The Apache-2.0 full text is already present locally at `.opencode/skills/axion-ui-design/LICENSE.txt:1-177`, so it is not duplicated here.

The MIT full text is already present locally at `.opencode/skills/axion-ui-design/references/apple/LICENSE.txt:1-21`. Reproduced verbatim below for the Apple reference only:

```
MIT License

Copyright (c) 2026 tekgnosis-net

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Former OPEN items (resolved 2026-12-04 by replacement)

1. **RESOLVED, `minimalist-ui.md`: replaced with original writing.** The adapted file was removed and rewritten from general design knowledge on 2026-12-04. No upstream content remains and no upstream license claim is made. See resolution 3 above and `.opencode/skills/SOURCES.md:33`.
2. **RESOLVED, `premium-ui-system.md`: replaced with original writing.** The adapted file was removed and rewritten from general design knowledge on 2026-12-04. No upstream content remains and no upstream license claim is made. See resolution 4 above and `.opencode/skills/SOURCES.md:34`.

Both items were resolved by the replacement option, not by obtaining a license grant from any upstream author. The Apache-2.0 and MIT notices for the two remaining adapted references are unchanged and remain in force.

No existing reference file, source file, local license file, or skill content was modified by this notices review.
