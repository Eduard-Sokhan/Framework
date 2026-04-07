import * as itemRepository from '../repositories/item.repository.js';

async function getItems(filters) {
  return itemRepository.findAll(filters);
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

export {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  updateItemImage,
};
