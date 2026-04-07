import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { ItemModel } from '../models/item.model.js';
import { createItemFromModel } from '../repositories/item.repository.js';
import {
  ensureDir,
  readJsonFile,
  writeJsonAtomic,
} from '../utils/file-storage.js';
import { createModelHash } from '../utils/model-hash.js';
import { itemsDir, versionFile } from '../utils/paths.js';

async function migrateData() {
  const currentHash = createModelHash(ItemModel);
  const versionInfo = await readJsonFile(versionFile, null);

  if (versionInfo?.hash === currentHash) {
    console.log('Migration is not required.');
    return;
  }

  await ensureDir(itemsDir);
  const entries = await readdir(itemsDir, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) {
      continue;
    }

    const filePath = join(itemsDir, entry.name);
    const item = await readJsonFile(filePath, null);

    if (!item) {
      continue;
    }

    const migratedItem = createItemFromModel(item, item.id);
    await writeJsonAtomic(filePath, migratedItem);
  }

  await writeJsonAtomic(versionFile, { hash: currentHash });
  console.log('Migration completed successfully.');
}

await migrateData();
