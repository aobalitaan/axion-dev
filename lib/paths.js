'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SOURCE_ROOT = path.resolve(__dirname, '..');

const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const RESERVED_PATTERN = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?$/i;

function validateName(name) {
  if (name === undefined) {
    return undefined;
  }
  if (
    typeof name !== 'string' ||
    name.length === 0 ||
    !NAME_PATTERN.test(name) ||
    name.includes('..') ||
    name.includes('/') ||
    name.includes('\\')
  ) {
    throw new Error(`Invalid --name "${name}": use letters, digits, dot, underscore or hyphen, without ".." or separators.`);
  }
  if (RESERVED_PATTERN.test(name)) {
    throw new Error(`Invalid --name "${name}": reserved device name.`);
  }
  return name;
}

function resolveTarget(cwd, name) {
  validateName(name);
  return name === undefined ? path.resolve(cwd) : path.resolve(cwd, name);
}

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function lstatExists(candidate) {
  try {
    fs.lstatSync(candidate);
    return true;
  } catch {
    return false;
  }
}

function canonicalize(input) {
  let current = path.resolve(input);
  const tail = [];

  while (!lstatExists(current)) {
    const parent = path.dirname(current);
    if (parent === current) {
      break;
    }
    tail.unshift(path.basename(current));
    current = parent;
  }

  try {
    return path.join(fs.realpathSync(current), ...tail);
  } catch {
    throw new Error(`Unsafe destination: cannot resolve ${toPosix(input)}`);
  }
}

function assertInside(targetCanonical, dest) {
  const canonical = canonicalize(dest);
  const rel = path.relative(targetCanonical, canonical);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Unsafe destination outside target: ${toPosix(dest)}`);
  }
  return toPosix(rel);
}

function listFilesRecursive(dir) {
  const files = [];
  const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

  function visit(current, relPrefix) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true }).sort(byName)) {
      const abs = path.join(current, entry.name);
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        visit(abs, rel);
      } else if (entry.isFile()) {
        files.push({ abs, rel });
      }
    }
  }

  visit(dir, '');
  return files;
}

module.exports = {
  SOURCE_ROOT,
  resolveTarget,
  canonicalize,
  toPosix,
  assertInside,
  listFilesRecursive,
};
