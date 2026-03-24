const booksController = require('#controllers/booksController.js');

function handleBooksRoute(req, res) {
  const method = req.method;
  const pathname = req.pathname;

  if (method === 'GET' && pathname === '/books') {
    return booksController.getBooks(req, res);
  }

  if (method === 'POST' && pathname === '/books') {
    return booksController.createBook(req, res);
  }

  if (method === 'PATCH' && pathname.startsWith('/books/')) {
    req.params = { id: pathname.split('/')[2] };
    return booksController.updateBook(req, res);
  }

  if (method === 'DELETE' && pathname.startsWith('/books/')) {
    req.params = { id: pathname.split('/')[2] };
    return booksController.deleteBook(req, res);
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Route not found' }));
}

module.exports = { handleBooksRoute };
