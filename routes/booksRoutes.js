import * as booksController from '#controllers/booksController.js';
import {
  createBookSchema,
  updateBookSchema,
  getBookParamsSchema,
  getBookQuerySchema,
  bookSchema,
  errorResponseSchema,
} from '#validators/schemas.js';


async function handleBooksRoute(fastify, options) {
  fastify.get(
    '/books',
    {
      schema: {
        querystring: getBookQuerySchema,
        response: {
          200: {
            type: 'array',
            items: bookSchema,
          },
          400: errorResponseSchema,
        },
      },
    },
    booksController.getBooks
  );

  fastify.post(
    '/books',
    {
      schema: {
        body: createBookSchema,
        response: {
          201: bookSchema,
          400: errorResponseSchema,
        },
      },
    },
    booksController.createBook
  );

  fastify.patch(
    '/books/:id',
    {
      schema: {
        params: getBookParamsSchema,
        body: updateBookSchema,
        response: {
          200: bookSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    booksController.updateBook
  );

  fastify.delete(
    '/books/:id',
    {
      schema: {
        params: getBookParamsSchema,
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
            },
          },
          404: errorResponseSchema,
        },
      },
    },
    booksController.deleteBook
  );
}

export { handleBooksRoute };
