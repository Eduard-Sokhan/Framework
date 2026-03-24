import * as bookRepository from '#repositories/bookRepository.js';

function getBooks(author) {
  return bookRepository.getAllBooks(author);
}

function createBook(bookData) {
  return bookRepository.addBook(bookData);
}

function updateBook(id, updates) {
  return bookRepository.updateBook(id, updates);
}

function deleteBook(id) {
  return bookRepository.deleteBook(id);
}

export { getBooks, createBook, updateBook, deleteBook };
