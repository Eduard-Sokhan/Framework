import * as itemRepository from '../repositories/item.repository.js';
import {
  getGenreDetailsForItem,
  getMissingGenreDetails,
} from './reference.service.js';

async function getItems(filters) {
  return itemRepository.findAll(filters);
}

async function getPaginatedItems(filters) {
  const { page = 1, limit = 10, ...queryFilters } = filters;
  const items = await itemRepository.findAll(queryFilters);
  const currentPage = Math.max(1, Number(page));
  const currentLimit = Math.max(1, Number(limit));
  const total = items.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / currentLimit);
  const startIndex = (currentPage - 1) * currentLimit;

  return {
    data: items.slice(startIndex, startIndex + currentLimit),
    meta: {
      total,
      page: currentPage,
      limit: currentLimit,
      totalPages,
    },
  };
}

async function getItemById(id) {
  return itemRepository.findById(id);
}

async function createItem(itemData) {
  return itemRepository.create(itemData);
}

async function updateItem(id, updates) {
  return itemRepository.update(id, updates);
}

async function deleteItem(id) {
  return itemRepository.remove(id);
}

async function updateItemImage(id, imagePath) {
  return itemRepository.replaceImage(id, imagePath);
}

async function getItemDetails(id, externalApiUrl) {
  const item = await getItemById(id);

  if (!item) {
    return null;
  }

  const genreDetails = await getGenreDetailsForItem(item, externalApiUrl).catch(
    () => getMissingGenreDetails()
  );

  return {
    ...item,
    genreDetails,
  };
}

export {
  getItems,
  getPaginatedItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  updateItemImage,
  getItemDetails,
};
