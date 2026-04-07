import { rm } from 'node:fs/promises';
import { join } from 'node:path';

import { ItemModel } from '../models/item.model.js';
import { ensureDir, writeJsonAtomic } from '../utils/file-storage.js';
import { createModelHash } from '../utils/model-hash.js';
import { itemsDir, versionFile } from '../utils/paths.js';

const initialBooks = [
  {
    id: 1,
    title: 'Kobzar1',
    author: 'Shevchenko1',
    year: 1841,
    genre: 'Poetry',
  },
  {
    id: 2,
    title: 'Kobzar2',
    author: 'Shevchenko2',
    year: 1842,
    genre: 'Poetry',
  },
  {
    id: 3,
    title: 'Kobzar3',
    author: 'Shevchenko3',
    year: 1843,
    genre: 'Poetry',
  },
  {
    id: 4,
    title: 'Kobzar4',
    author: 'Shevchenko4',
    year: 1844,
    genre: 'Poetry',
  },
];

async function seedData() {
  await rm(itemsDir, { recursive: true, force: true });
  await ensureDir(itemsDir);

  for (const book of initialBooks) {
    const item = {
      ...structuredClone(ItemModel),
      ...book,
    };

    await writeJsonAtomic(join(itemsDir, `${item.id}.json`), item);
  }

  await writeJsonAtomic(versionFile, { hash: createModelHash(ItemModel) });
  console.log('Seed completed successfully.');
}

await seedData();
