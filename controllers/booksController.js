const {
  ajv,
  createBookSchema,
  updateBookSchema,
  querySchema,
  paramsIdSchema,
} = require('#validators/schemas.js');
const bookService = require('#services/bookService.js');
const { log } = require('#utils/logger.js');

const validateCreateBook = ajv.compile(createBookSchema);
const validateUpdateBook = ajv.compile(updateBookSchema);
const validateQuery = ajv.compile(querySchema);
const validateParamsId = ajv.compile(paramsIdSchema);

function getBooks(req, res) {
  const author = req.query.author;
  if (author && !validateQuery({ author })) {
    res.statusCode = 400;
    log(req, 400);
    return res.end(JSON.stringify({ error: 'Invalid query' }));
  }
  const books = bookService.getBooks(author);
  res.statusCode = 200;
  log(req, 200);
  res.end(JSON.stringify(books));
}

function createBook(req, res) {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    try {
      const data = JSON.parse(body);
      if (!validateCreateBook(data)) {
        res.statusCode = 400;
        log(req, 400);
        return res.end(JSON.stringify({ error: 'Invalid data' }));
      }
      const newBook = bookService.createBook(data);
      res.statusCode = 201;
      log(req, 201);
      res.end(JSON.stringify(newBook));
    } catch {
      res.statusCode = 400;
      log(req, 400);
      res.end(JSON.stringify({ error: 'Invalid JSON' }));
    }
  });
}

function updateBook(req, res) {
  const id = parseInt(req.params.id);
  if (!validateParamsId({ id: req.params.id })) {
    res.statusCode = 400;
    log(req, 400);
    return res.end(JSON.stringify({ error: 'Invalid id' }));
  }
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    try {
      const updates = JSON.parse(body);
      if (updates.id || !validateUpdateBook(updates)) {
        res.statusCode = 400;
        log(req, 400);
        return res.end(JSON.stringify({ error: 'Invalid updates' }));
      }
      const updatedBook = bookService.updateBook(id, updates);
      if (!updatedBook) {
        res.statusCode = 404;
        log(req, 404);
        return res.end(JSON.stringify({ error: 'Not found' }));
      }
      res.statusCode = 200;
      log(req, 200);
      res.end(JSON.stringify(updatedBook));
    } catch {
      res.statusCode = 400;
      log(req, 400);
      res.end(JSON.stringify({ error: 'Invalid JSON' }));
    }
  });
}

function deleteBook(req, res) {
  const id = parseInt(req.params.id);
  if (!validateParamsId({ id: req.params.id })) {
    res.statusCode = 400;
    log(req, 400);
    return res.end(JSON.stringify({ error: 'Invalid id' }));
  }
  const deleted = bookService.deleteBook(id);
  if (!deleted) {
    res.statusCode = 404;
    log(req, 404);
    return res.end(JSON.stringify({ error: 'Not found' }));
  }
  res.statusCode = 200;
  log(req, 200);
  res.end(JSON.stringify({ message: 'Deleted' }));
}

module.exports = { getBooks, createBook, updateBook, deleteBook };
