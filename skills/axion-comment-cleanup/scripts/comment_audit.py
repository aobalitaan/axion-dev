#!/usr/bin/env python3
"""Comment inventory, ratchet and line-shed measurement for a codebase.

Why a script instead of a linter rule: a comment *budget* is per file, and no
stock linter rule expresses "this file may keep 7 comment lines, that file 0".
This counts exactly, freezes the count in a JSON budget, and refuses growth.

    python comment_audit.py                     # table, whole repo
    python comment_audit.py --paths src tests --md
    python comment_audit.py --list              # file:line:text inventory
    python comment_audit.py --check             # CI gate (exit 1 on growth)
    python comment_audit.py --update            # freeze/lower the budget

Units: one "comment line" is one physical source line occupied by a comment.
Excluded from the budget (reported separately): tool directives
(noqa, type: ignore, eslint-disable, @ts-expect-error, ...), licence headers,
shebang/encoding lines, and doc blocks (`/** ... */`, and Python docstrings,
which are not comments at all). Those are contract or machine input, not prose;
the skill audits them by rewriting, never by deleting.

JS/TS comments are extracted exactly through the project's own ESLint +
TypeScript parser (scripts/count_comments.mjs). If that is unavailable the
scanner falls back to a line-based approximation and says so on stderr.
"""

from __future__ import annotations

import argparse
import ast
import io
import json
import os
import re
import subprocess
import sys
import tokenize
from datetime import date
from typing import Dict, Iterable, List, Optional, Sequence, Tuple

PY_EXTENSIONS = {".py"}
JS_EXTENSIONS = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"}

DEFAULT_EXCLUDES = {
    ".git", ".hg", ".svn", ".next", "node_modules", "__pycache__", ".venv",
    "venv", "env", "dist", "build", "out", "coverage", ".pytest_cache",
    ".mypy_cache", ".ruff_cache", ".turbo", ".idea", ".vscode", "vendor",
    ".opencode",
}

EXCLUDE_GLOBS = ("*.min.js", "*.min.css", "*.lock", "*-lock.json", "package-lock.json")

DIRECTIVE = re.compile(
    r"^(?:!|-\*-|noqa\b|type:\s*ignore|pragma:|fmt:|isort:|pyright:|mypy:"
    r"|eslint|@ts-|prettier-ignore|istanbul|c8\b|vitest-environment|@vitest"
    r"|biome-ignore|tslint:|sourceMappingURL|region\b|endregion\b)",
    re.IGNORECASE,
)

LICENCE = re.compile(r"(copyright|licen[cs]e|spdx-license)", re.IGNORECASE)


class Comment(object):
    def __init__(self, path, line, end_line, text, kind, inline=False, doc=False):
        self.path = path
        self.line = line
        self.end_line = end_line
        self.text = text
        self.kind = kind  # "line" | "block"
        self.inline = inline
        self.doc = doc
        self.licence = False

    @property
    def lines(self):
        return max(1, self.end_line - self.line + 1)

    @property
    def directive(self):
        if self.kind == "shebang":
            return True
        return bool(DIRECTIVE.match(self.text.strip()))

    @property
    def budgetable(self):
        return not (self.directive or self.licence or self.doc)

    def as_dict(self):
        return {
            "path": self.path,
            "line": self.line,
            "end_line": self.end_line,
            "kind": self.kind,
            "text": self.text,
            "inline": self.inline,
            "doc": self.doc,
            "directive": self.directive,
            "licence": self.licence,
        }


def iter_files(root: str, paths: Sequence[str], excludes: Iterable[str]):
    excluded_dirs = set(DEFAULT_EXCLUDES) | {e.rstrip("/") for e in excludes if "/" not in e}
    excluded_globs = tuple(list(EXCLUDE_GLOBS) + [e for e in excludes if "/" in e or "*" in e])

    for entry in paths:
        start = entry if os.path.isabs(entry) else os.path.join(root, entry)
        if os.path.isfile(start):
            yield os.path.relpath(start, root)
            continue
        for dirpath, dirnames, filenames in os.walk(start):
            dirnames[:] = sorted(d for d in dirnames if d not in excluded_dirs and not d.startswith(".git"))
            for name in sorted(filenames):
                rel = os.path.relpath(os.path.join(dirpath, name), root)
                if any(_match_glob(rel, pattern) for pattern in excluded_globs):
                    continue
                if os.path.splitext(name)[1] in PY_EXTENSIONS | JS_EXTENSIONS:
                    yield rel


def _match_glob(path: str, pattern: str) -> bool:
    from fnmatch import fnmatch

    return fnmatch(path, pattern) or fnmatch(os.path.basename(path), pattern)


def scan_python(root: str, rel: str) -> Tuple[List[Comment], int]:
    path = os.path.join(root, rel)
    with open(path, "rb") as handle:
        raw = handle.read()
    text = raw.decode("utf-8", errors="replace")
    comments: List[Comment] = []
    try:
        for token in tokenize.generate_tokens(io.StringIO(text).readline):
            if token.type != tokenize.COMMENT:
                continue
            line = token.start[0]
            prefix = token.line[: token.start[1]]
            comments.append(
                Comment(
                    path=rel,
                    line=line,
                    end_line=line,
                    text=token.string.lstrip("#").strip(),
                    kind="line",
                    inline=bool(prefix.strip()),
                )
            )
    except (tokenize.TokenError, IndentationError, SyntaxError):
        pass  # still report what tokenized; the parser failure is not our job

    docstring_lines = 0
    try:
        tree = ast.parse(text)
        for node in ast.walk(tree):
            if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)):
                body = getattr(node, "body", [])
                if body and isinstance(body[0], ast.Expr) and isinstance(getattr(body[0], "value", None), ast.Constant) and isinstance(body[0].value.value, str):
                    docstring_lines += (body[0].end_lineno or body[0].lineno) - body[0].lineno + 1
    except SyntaxError:
        pass

    _mark_licence(comments, text)
    return comments, docstring_lines


def scan_js_fallback(root: str, rel: str) -> List[Comment]:
    path = os.path.join(root, rel)
    with open(path, "r", encoding="utf-8", errors="replace") as handle:
        lines = handle.read().splitlines()
    comments: List[Comment] = []
    in_block = False
    start = 0
    buffer: List[str] = []
    for number, line in enumerate(lines, 1):
        index = 0
        quote = None
        if in_block:
            end = line.find("*/")
            if end == -1:
                buffer.append(line)
                continue
            buffer.append(line[:end])
            comments.append(Comment(rel, start, number, "\n".join(buffer).strip(), "block", doc=buffer[0].lstrip().startswith("*")))
            buffer, in_block = [], False
            index = end + 2
        while index < len(line):
            char = line[index]
            if quote:
                if char == "\\":
                    index += 2
                    continue
                if char == quote:
                    quote = None
                index += 1
                continue
            if char in "'\"`":
                quote = char
                index += 1
                continue
            if line.startswith("//", index):
                comments.append(Comment(rel, number, number, line[index + 2 :].strip(), "line", inline=bool(line[:index].strip())))
                break
            if line.startswith("/*", index):
                start = number
                end = line.find("*/", index + 2)
                if end == -1:
                    in_block = True
                    buffer = [line[index + 2 :]]
                else:
                    body = line[index + 2 : end]
                    comments.append(Comment(rel, number, number, body.strip(), "block", inline=bool(line[:index].strip()), doc=body.lstrip().startswith("*")))
                    index = end + 2
                    continue
                break
            index += 1
    if in_block:
        comments.append(Comment(rel, start, len(lines), "\n".join(buffer).strip(), "block", doc=buffer[0].lstrip().startswith("*")))
    _mark_licence(comments, "\n".join(lines))
    return comments


def scan_js_exact(root: str, rels: Sequence[str]) -> Optional[Dict[str, List[Comment]]]:
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "count_comments.mjs")
    if not os.path.isfile(script):
        return None

    candidates = [root]
    try:
        for name in sorted(os.listdir(root)):
            candidate = os.path.join(root, name)
            if os.path.isdir(os.path.join(candidate, "node_modules")):
                candidates.append(candidate)
    except OSError:
        pass

    payload = None
    errors: List[str] = []
    for resolve_from in candidates:
        try:
            proc = subprocess.run(
                ["node", script, "--resolve-from", resolve_from] + list(rels),
                cwd=root,
                capture_output=True,
                text=True,
                timeout=300,
            )
        except (OSError, subprocess.TimeoutExpired):
            return None
        if proc.returncode == 0:
            try:
                payload = json.loads(proc.stdout)
            except ValueError:
                payload = None
            if payload is not None:
                break
        elif proc.stderr:
            errors.append(proc.stderr.strip())
    if payload is None:
        if errors:
            sys.stderr.write(errors[-1] + "\n")
        return None
    out: Dict[str, List[Comment]] = {}
    for rel, entry in payload.get("files", {}).items():
        comments = [
            Comment(
                path=rel,
                line=item["line"],
                end_line=item["endLine"],
                text=item["text"],
                kind="line" if item["type"] == "Line" else "shebang" if item["type"] == "Shebang" else "block",
                doc=bool(item.get("doc")),
            )
            for item in entry.get("comments", [])
        ]
        with open(os.path.join(root, rel), "r", encoding="utf-8", errors="replace") as handle:
            _mark_licence(comments, handle.read())
        out[rel] = comments
    return out


def _mark_licence(comments: List[Comment], text: str) -> None:
    for comment in comments:
        if comment.line <= 5 and LICENCE.search(comment.text):
            comment.licence = True


def collect(root: str, paths: Sequence[str], excludes: Sequence[str]) -> Tuple[Dict[str, List[Comment]], Dict[str, int]]:
    files = list(iter_files(root, paths, excludes))
    py_files = [f for f in files if os.path.splitext(f)[1] in PY_EXTENSIONS]
    js_files = [f for f in files if os.path.splitext(f)[1] in JS_EXTENSIONS]

    by_file: Dict[str, List[Comment]] = {}
    docstrings: Dict[str, int] = {}
    for rel in py_files:
        by_file[rel], docstrings[rel] = scan_python(root, rel)

    if js_files:
        exact = scan_js_exact(root, js_files)
        if exact is None:
            sys.stderr.write("comment_audit: ESLint unavailable, using approximate JS/TS scanner\n")
            exact = {rel: scan_js_fallback(root, rel) for rel in js_files}
        by_file.update(exact)

    return by_file, docstrings


def totals(by_file: Dict[str, List[Comment]], docstrings: Dict[str, int]):
    all_comments = [c for comments in by_file.values() for c in comments]
    return {
        "files": len(by_file),
        "comment_lines": sum(c.lines for c in all_comments),
        "budget_lines": sum(c.lines for c in all_comments if c.budgetable),
        "directive_lines": sum(c.lines for c in all_comments if c.directive),
        "licence_lines": sum(c.lines for c in all_comments if c.licence),
        "doc_lines": sum(c.lines for c in all_comments if c.doc),
        "docstring_lines": sum(docstrings.values()),
        "standalone": sum(1 for c in all_comments if not c.inline and c.budgetable),
        "inline": sum(1 for c in all_comments if c.inline and c.budgetable),
    }


def budget_counts(by_file: Dict[str, List[Comment]]) -> Dict[str, int]:
    return {
        rel: sum(c.lines for c in comments if c.budgetable)
        for rel, comments in by_file.items()
    }


def load_budget(path: str) -> dict:
    if not os.path.isfile(path):
        return {"version": 1, "adopted": False, "updated": None, "files": {}}
    with open(path, "r", encoding="utf-8") as handle:
        data = json.load(handle)
    data.setdefault("files", {})
    data.setdefault("adopted", False)
    return data


def save_budget(path: str, budget: dict) -> None:
    budget["updated"] = date.today().isoformat()
    budget["files"] = {key: budget["files"][key] for key in sorted(budget["files"])}
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(budget, handle, indent=2, sort_keys=False)
        handle.write("\n")


def in_scope(rel: str, scopes: Sequence[str]) -> bool:
    if not scopes:
        return True
    rel = rel.replace(os.sep, "/")
    for scope in scopes:
        scope = scope.replace(os.sep, "/").rstrip("/")
        if scope in ("", "."):
            return True
        if rel == scope or rel.startswith(scope + "/"):
            return True
    return False


def check_budget(counts: Dict[str, int], budget: dict, scopes: Sequence[str] = ()) -> Tuple[List[str], List[str]]:
    violations, lowerable = [], []
    for rel, count in sorted(counts.items()):
        allowed = budget["files"].get(rel)
        if allowed is None:
            if budget.get("adopted") and count > 0:
                violations.append("%s: %d comment lines (new file, budget 0)" % (rel, count))
            continue
        if count > allowed:
            violations.append("%s: %d > budget %d" % (rel, count, allowed))
        elif count < allowed:
            lowerable.append("%s: %d < budget %d (lower it)" % (rel, count, allowed))
    for rel, allowed in sorted(budget["files"].items()):
        if rel not in counts and allowed > 0 and in_scope(rel, scopes):
            lowerable.append("%s: file gone or excluded (remove %d)" % (rel, allowed))
    return violations, lowerable


def update_budget(counts: Dict[str, int], budget: dict, scopes: Sequence[str] = ()) -> Tuple[int, List[str]]:
    changed, refused = 0, []
    for rel, count in sorted(counts.items()):
        allowed = budget["files"].get(rel)
        if allowed is None:
            if budget.get("adopted") and count > 0:
                refused.append("%s: new file with %d comments; delete them instead" % (rel, count))
                continue
            budget["files"][rel] = count
            changed += 1
        elif count < allowed:
            budget["files"][rel] = count
            changed += 1
        elif count > allowed:
            refused.append("%s: %d > budget %d; --update never raises" % (rel, count, allowed))
    for rel, allowed in list(budget["files"].items()):
        if rel not in counts and allowed > 0 and in_scope(rel, scopes):
            del budget["files"][rel]
            changed += 1
    return changed, refused


def area(rel: str) -> str:
    parts = rel.split(os.sep)
    return os.sep.join(parts[:2]) if len(parts) > 2 else os.sep.join(parts[:1])


def print_table(by_file: Dict[str, List[Comment]], docstrings: Dict[str, int]) -> None:
    header = "%-58s %5s %5s %5s %5s" % ("file", "cmts", "lines", "inline", "doc")
    print(header)
    print("-" * len(header))
    for rel in sorted(by_file):
        comments = by_file[rel]
        budgetable = [c for c in comments if c.budgetable]
        if not comments:
            continue
        print(
            "%-58s %5d %5d %5d %5d"
            % (
                rel if len(rel) <= 58 else "..." + rel[-55:],
                len(budgetable),
                sum(c.lines for c in budgetable),
                sum(1 for c in budgetable if c.inline),
                sum(c.lines for c in comments if c.doc) + docstrings.get(rel, 0),
            )
        )


def print_markdown(by_file: Dict[str, List[Comment]], docstrings: Dict[str, int]) -> None:
    print("| Area | Comment lines | Budgetable | Files |")
    print("|---|---:|---:|---:|")
    grouped: Dict[str, List[str]] = {}
    for rel in by_file:
        grouped.setdefault(area(rel), []).append(rel)
    for name in sorted(grouped):
        comments = [c for rel in grouped[name] for c in by_file[rel]]
        print(
            "| `%s` | %d | %d | %d |"
            % (name, sum(c.lines for c in comments), sum(c.lines for c in comments if c.budgetable), len(grouped[name]))
        )


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--root", default=".", help="repository root (default: .)")
    parser.add_argument("--paths", nargs="*", default=["."], help="files or directories to scan")
    parser.add_argument("--exclude", action="append", default=[], help="extra dir names or globs")
    parser.add_argument("--budget", default=".comment-budget.json", help="budget file path")
    parser.add_argument("--check", action="store_true", help="fail if any file exceeds its budget")
    parser.add_argument("--update", action="store_true", help="freeze or lower the budget (never raises)")
    parser.add_argument("--adopt", action="store_true", help="with --update: mark the repo adopted (new files must be comment-free)")
    parser.add_argument("--list", action="store_true", help="print file:line:text inventory")
    parser.add_argument("--json", action="store_true", help="machine-readable output")
    parser.add_argument("--md", action="store_true", help="markdown summary by area")
    args = parser.parse_args(argv)

    root = os.path.abspath(args.root)
    budget_path = args.budget if os.path.isabs(args.budget) else os.path.join(root, args.budget)
    by_file, docstrings = collect(root, args.paths, args.exclude)
    counts = budget_counts(by_file)
    summary = totals(by_file, docstrings)
    budget = load_budget(budget_path)

    if args.list:
        for rel in sorted(by_file):
            for comment in sorted(by_file[rel], key=lambda c: c.line):
                tag = "doc" if comment.doc else "licence" if comment.licence else "directive" if comment.directive else "inline" if comment.inline else "comment"
                print("%s:%d: [%s] %s" % (rel, comment.line, tag, comment.text.replace("\n", " ")[:160]))

    if args.json:
        print(json.dumps({"summary": summary, "files": {rel: [c.as_dict() for c in by_file[rel]] for rel in sorted(by_file)}, "budget": budget}, indent=2))
    elif args.md:
        print_markdown(by_file, docstrings)
    elif not args.list:
        print_table(by_file, docstrings)
        print()
        print(
            "%(files)d files | %(comment_lines)d comment lines (%(budget_lines)d budgetable, "
            "%(standalone)d standalone, %(inline)d inline) | %(doc_lines)d doc-block lines | "
            "%(docstring_lines)d docstring lines | %(directive_lines)d directive | %(licence_lines)d licence"
            % summary
        )

    if args.update:
        changed, refused = update_budget(counts, budget, args.paths)
        if args.adopt:
            if refused:
                print("\nnot adopted: fix the refusals above, then re-run --adopt")
            else:
                budget["adopted"] = True
        save_budget(budget_path, budget)
        print("\nbudget updated: %d entries changed -> %s" % (changed, budget_path))
        for item in refused:
            print("  refused: %s" % item)

    if args.check:
        if not os.path.isfile(budget_path):
            print("no budget file at %s; run --update to freeze a baseline" % budget_path, file=sys.stderr)
        violations, lowerable = check_budget(counts, budget, args.paths)
        for item in violations:
            print("OVER BUDGET: %s" % item, file=sys.stderr)
        for item in lowerable:
            print("lowerable: %s" % item, file=sys.stderr)
        if violations:
            print("%d budget violation(s). Delete comments or lower the budget in this PR." % len(violations), file=sys.stderr)
            return 1
        print("comment budget OK (%d files)" % len(counts))

    return 0


if __name__ == "__main__":
    sys.exit(main())
