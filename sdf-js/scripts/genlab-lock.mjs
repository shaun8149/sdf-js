import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const lockSlug = (id) => id.replace(/[^A-Za-z0-9._-]/g, '_');

const processAlive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e?.code === 'EPERM';
  }
};

const liveLockOwner = (dir) => {
  if (!existsSync(dir)) return null;
  try {
    const pid = Number(readFileSync(join(dir, 'pid'), 'utf8').trim());
    if (Number.isInteger(pid) && pid > 0 && processAlive(pid)) return pid;
  } catch {}
  return null;
};

export function acquireItemLock(rootDir, id, { pid = process.pid } = {}) {
  const lockRoot = join(rootDir, '.locks');
  mkdirSync(lockRoot, { recursive: true });
  const dir = join(lockRoot, `${lockSlug(id)}.lock`);

  for (;;) {
    try {
      mkdirSync(dir);
      writeFileSync(join(dir, 'pid'), `${pid}\n`);
      return () => rmSync(dir, { recursive: true, force: true });
    } catch (e) {
      if (e?.code !== 'EEXIST') throw e;
      if (liveLockOwner(dir)) return null;
      rmSync(dir, { recursive: true, force: true });
    }
  }
}
