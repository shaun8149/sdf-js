#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { acquireItemLock, lockSlug } from './genlab-lock.mjs';

const root = mkdtempSync(join(tmpdir(), 'genlab-lock-'));

try {
  const first = acquireItemLock(root, 'same/id', { pid: process.pid });
  assert.equal(typeof first, 'function');
  assert.equal(acquireItemLock(root, 'same/id', { pid: process.pid }), null);
  assert.ok(existsSync(join(root, '.locks', `${lockSlug('same/id')}.lock`)));

  first();
  const afterRelease = acquireItemLock(root, 'same/id', { pid: process.pid });
  assert.equal(typeof afterRelease, 'function');
  afterRelease();

  const stale = acquireItemLock(root, 'stale-id', { pid: 999999999 });
  assert.equal(typeof stale, 'function');
  const afterStale = acquireItemLock(root, 'stale-id', { pid: process.pid });
  assert.equal(typeof afterStale, 'function');
  afterStale();

  console.log('genlab lock tests passed');
} finally {
  rmSync(root, { recursive: true, force: true });
}
