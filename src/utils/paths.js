import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(currentDir, '../..');
const dataDir = join(projectRoot, 'data');
const itemsDir = join(dataDir, 'items');
const backupsDir = join(dataDir, 'backups');
const cacheDir = join(dataDir, 'cache');
const referenceCacheFile = join(cacheDir, 'reference.json');
const uploadsDir = join(projectRoot, 'uploads');
const versionFile = join(dataDir, 'version.json');

export {
  projectRoot,
  dataDir,
  itemsDir,
  backupsDir,
  cacheDir,
  referenceCacheFile,
  uploadsDir,
  versionFile,
};
