const { BOOKS } = require('#data/books.js');

function getAllBooks(author) {
  let result = [...BOOKS];
  if (author) {
    result = result.filter(
      (b) => b.author.toLowerCase() === author.toLowerCase()
    );
  }
  return result;
}

function getBookById(id) {
  return BOOKS.find((b) => b.id === id);
}

function addBook(book) {
  const newBook = {
    id: BOOKS.length ? BOOKS[BOOKS.length - 1].id + 1 : 1,
    ...book,
  };
  BOOKS.push(newBook);
  return newBook;
}

function updateBook(id, updates) {
  const index = BOOKS.findIndex((b) => b.id === id);
  if (index === -1) return null;
  BOOKS[index] = { ...BOOKS[index], ...updates };
  return BOOKS[index];
}

function deleteBook(id) {
  const index = BOOKS.findIndex((b) => b.id === id);
  if (index === -1) return false;
  BOOKS.splice(index, 1);
  return true;
}

module.exports = { getAllBooks, getBookById, addBook, updateBook, deleteBook };
