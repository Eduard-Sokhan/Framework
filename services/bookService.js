require('module-alias/register');
const bookRepository = require('#repositories/bookRepository.js');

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

module.exports = { getBooks, createBook, updateBook, deleteBook };
