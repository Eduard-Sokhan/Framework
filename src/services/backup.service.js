import { copyFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { ensureDir } from '../utils/file-storage.js';
import { backupsDir, itemsDir } from '../utils/paths.js';

async function cleanupOldBackups() {
  const entries = await readdir(backupsDir, { withFileTypes: true });
  const backupDirs = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .reverse();

  const oldBackups = backupDirs.slice(5);

  await Promise.all(
    oldBackups.map((directory) =>
      rm(join(backupsDir, directory), { recursive: true, force: true })
    )
  );
}

async function createBackup() {
  await ensureDir(itemsDir);
  await ensureDir(backupsDir);

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const targetDir = join(backupsDir, timestamp);

  await ensureDir(targetDir);

  const entries = await readdir(itemsDir, { withFileTypes: true });

  await Promise.all(
    entries
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .map((entry) =>
        copyFile(join(itemsDir, entry.name), join(targetDir, entry.name))
      )
  );

  await cleanupOldBackups();
}

export { createBackup };
