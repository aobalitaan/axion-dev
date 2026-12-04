'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { assertInside } = require('./paths');

function install(ops, target, canonicalTarget, options = {}) {
  const { force = false, dryRun = false, log = () => {} } = options;
  const counts = { written: 0, overwritten: 0, skipped: 0 };

  const planned = ops.map((op) => {
    const dest = path.join(target, ...op.rel.split('/'));
    const exists = fs.existsSync(dest);
    const action = !exists ? 'write' : force ? 'overwrite' : 'skip';
    return { ...op, dest, action };
  });

  for (const op of planned) {
    assertInside(canonicalTarget, op.dest);
    assertInside(canonicalTarget, path.dirname(op.dest));
  }

  for (const op of planned) {
    log(`${op.action} ${op.rel}`);

    if (op.action === 'skip') {
      counts.skipped += 1;
      continue;
    }
    if (op.action === 'write') {
      counts.written += 1;
    } else {
      counts.overwritten += 1;
    }
    if (dryRun) {
      continue;
    }

    fs.mkdirSync(path.dirname(op.dest), { recursive: true });
    if (op.source !== undefined) {
      fs.copyFileSync(op.source, op.dest);
    } else {
      fs.writeFileSync(op.dest, op.content);
    }
  }

  return counts;
}

module.exports = { install };
