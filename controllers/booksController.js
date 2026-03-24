import * as bookService from '#services/bookService.js';
import { log } from '#utils/logger.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '#constants/errors.js';


async function getBooks(request, reply) {
  const author = request.query.author;

  try {
    const books = bookService.getBooks(author);
    log(request, 200);
    return reply.code(200).send(books);
  } catch (error) {
    request.log.error(error);
    return reply.badRequest(ERROR_MESSAGES.INVALID_QUERY);
  }
}


async function createBook(request, reply) {
  try {
    const data = request.body;
    const newBook = bookService.createBook(data);
    log(request, 201);
    return reply.code(201).send(newBook);
  } catch (error) {
    request.log.error(error);
    return reply.badRequest(ERROR_MESSAGES.INVALID_DATA);
  }
}


async function updateBook(request, reply) {
  try {
    const id = parseInt(request.params.id);
    const updates = request.body;

    if (updates.id) {
      return reply.badRequest(ERROR_MESSAGES.INVALID_UPDATES);
    }

    const updatedBook = bookService.updateBook(id, updates);

    if (!updatedBook) {
      log(request, 404);
      return reply.notFound(ERROR_MESSAGES.NOT_FOUND);
    }

    log(request, 200);
    return reply.code(200).send(updatedBook);
  } catch (error) {
    request.log.error(error);
    return reply.badRequest(ERROR_MESSAGES.INVALID_DATA);
  }
}


async function deleteBook(request, reply) {
  try {
    const id = parseInt(request.params.id);
    const deleted = bookService.deleteBook(id);

    if (!deleted) {
      log(request, 404);
      return reply.notFound(ERROR_MESSAGES.NOT_FOUND);
    }

    log(request, 200);
    return reply.code(200).send({ message: SUCCESS_MESSAGES.DELETED });
  } catch (error) {
    request.log.error(error);
    return reply.badRequest();
  }
}

export { getBooks, createBook, updateBook, deleteBook };
