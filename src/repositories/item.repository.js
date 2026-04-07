import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { ItemModel } from '../models/item.model.js';
import {
  ensureDir,
  readJsonFile,
  writeJsonAtomic,
} from '../utils/file-storage.js';
import { itemsDir } from '../utils/paths.js';

function cloneItemModel() {
  return structuredClone(ItemModel);
}

function createItemFromModel(data, id) {
  return {
    ...cloneItemModel(),
    ...data,
    id,
  };
}

function getItemFilePath(id) {
  return join(itemsDir, `${id}.json`);
}

async function getExistingIds() {
  await ensureDir(itemsDir);
  const entries = await readdir(itemsDir, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => Number.parseInt(entry.name.replace('.json', ''), 10))
    .filter((id) => Number.isInteger(id))
    .sort((left, right) => left - right);
}

async function findAll(filters = {}) {
  await ensureDir(itemsDir);
  const entries = await readdir(itemsDir, { withFileTypes: true });

  const items = await Promise.all(
    entries
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .sort((left, right) =>
        left.name.localeCompare(right.name, undefined, { numeric: true })
      )
      .map((entry) => readJsonFile(join(itemsDir, entry.name)))
  );

  return items.filter((item) => {
    if (!item) {
      return false;
    }

    if (
      filters.author &&
      item.author.toLowerCase() !== filters.author.toLowerCase()
    ) {
      return false;
    }

    if (
      filters.genre &&
      item.genre.toLowerCase() !== filters.genre.toLowerCase()
    ) {
      return false;
    }

    return true;
  });
}

async function findById(id) {
  return readJsonFile(getItemFilePath(id), null);
}

async function create(data) {
  const existingIds = await getExistingIds();
  const nextId = existingIds.length > 0 ? existingIds.at(-1) + 1 : 1;
  const item = createItemFromModel(data, nextId);

  await writeJsonAtomic(getItemFilePath(nextId), item);

  return item;
}

async function update(id, changes) {
  const existingItem = await findById(id);

  if (!existingItem) {
    return null;
  }

  const item = {
    ...cloneItemModel(),
    ...existingItem,
    ...changes,
    id,
  };

  await writeJsonAtomic(getItemFilePath(id), item);

  return item;
}

async function remove(id) {
  try {
    await rm(getItemFilePath(id));
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }

    throw error;
  }
}

async function replaceImage(id, imagePath) {
  return update(id, { image: imagePath });
}

export {
  findAll,
  findById,
  create,
  update,
  remove,
  replaceImage,
  createItemFromModel,
};
