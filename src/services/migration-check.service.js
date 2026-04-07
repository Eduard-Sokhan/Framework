import { ItemModel } from '../models/item.model.js';
import { readJsonFile, writeJsonAtomic } from '../utils/file-storage.js';
import { createModelHash } from '../utils/model-hash.js';
import { versionFile } from '../utils/paths.js';

async function checkModelVersion() {
  const currentHash = createModelHash(ItemModel);
  const versionInfo = await readJsonFile(versionFile, null);

  if (!versionInfo) {
    await writeJsonAtomic(versionFile, { hash: currentHash });
    return false;
  }

  return versionInfo.hash !== currentHash;
}

export { checkModelVersion };
