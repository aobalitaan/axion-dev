#!/usr/bin/env node
// Exact comment extraction for JS/TS/JSX using the project's own ESLint.
//
// Usage:
//   node count_comments.mjs --resolve-from <dir> <file> [<file> ...]
//
// Prints {"files": {"<path>": {"comments": [{line, endLine, type, text, doc}],
//                              "parseError": null|string}}} on stdout.
//
// ESLint's SourceCode#getAllComments() is the only cheap way to get comments
// without a hand-written lexer, and it is already installed wherever a JS/TS
// project lints. Nothing here needs the project's eslint config: the file is
// parsed with the TypeScript parser and a throwaway collector rule.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const argv = process.argv.slice(2);
let resolveFrom = process.cwd();
const files = [];
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === "--resolve-from") {
    resolveFrom = argv[i + 1];
    i += 1;
  } else {
    files.push(argv[i]);
  }
}

const requireFrom = createRequire(path.join(path.resolve(resolveFrom), "package.json"));

function load(name) {
  try {
    return requireFrom(name);
  } catch (error) {
    process.stderr.write(`count_comments: cannot resolve ${name} from ${resolveFrom}\n`);
    process.exit(3);
  }
}

const { Linter } = load("eslint");
const parser = load("@typescript-eslint/parser");

const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);

function collect(file) {
  const absolute = path.resolve(file);
  const text = fs.readFileSync(absolute, "utf8");
  const comments = [];
  const rule = {
    create(context) {
      const source = context.sourceCode ?? context.getSourceCode();
      return {
        Program() {
          for (const comment of source.getAllComments()) {
            const type = comment.type; // "Line" | "Block" | "Shebang"
            comments.push({
              line: comment.loc.start.line,
              endLine: comment.loc.end.line,
              type,
              text: comment.value.trim(),
              doc: type === "Block" && comment.value.trimStart().startsWith("*"),
            });
          }
        },
      };
    },
  };

  const linter = new Linter({ configType: "flat" });
  const config = {
    // Explicit extension globs: a bare "**/*" does not match in Linter.verify.
    files: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.jsx", "**/*.mjs", "**/*.cjs"],
    languageOptions: {
      parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: EXTENSIONS.has(path.extname(absolute)) },
      },
    },
    plugins: { counter: { rules: { comments: rule } } },
    rules: { "counter/comments": "error" },
  };

  let parseError = null;
  try {
    const messages = linter.verify(text, config, { filename: path.basename(absolute) });
    const fatal = messages.find((message) => message.fatal);
    if (fatal) parseError = fatal.message;
  } catch (error) {
    parseError = String(error && error.message ? error.message : error);
  }

  return { comments, parseError };
}

const out = { files: {} };
for (const file of files) {
  if (!EXTENSIONS.has(path.extname(file))) continue;
  out.files[file] = collect(file);
}
process.stdout.write(JSON.stringify(out));
