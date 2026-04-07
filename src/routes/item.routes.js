import * as itemController from '../controllers/item.controller.js';
import {
  createItemSchema,
  deleteResponseSchema,
  errorResponseSchema,
  imageUploadResponseSchema,
  importReportSchema,
  itemParamsSchema,
  itemQuerySchema,
  itemSchema,
  updateItemSchema,
} from '../schemas/item.schemas.js';

function registerCrudRoutes(fastify, prefix) {
  fastify.get(
    prefix,
    {
      schema: {
        querystring: itemQuerySchema,
        response: {
          200: {
            type: 'array',
            items: itemSchema,
          },
        },
      },
    },
    itemController.getItems
  );

  fastify.post(
    prefix,
    {
      schema: {
        body: createItemSchema,
        response: {
          201: itemSchema,
          400: errorResponseSchema,
        },
      },
    },
    itemController.createItem
  );

  fastify.patch(
    `${prefix}/:id`,
    {
      schema: {
        params: itemParamsSchema,
        body: updateItemSchema,
        response: {
          200: itemSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    itemController.updateItem
  );

  fastify.delete(
    `${prefix}/:id`,
    {
      schema: {
        params: itemParamsSchema,
        response: {
          200: deleteResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    itemController.deleteItem
  );
}

async function registerItemRoutes(fastify) {
  registerCrudRoutes(fastify, '/items');
  registerCrudRoutes(fastify, '/books');

  fastify.get('/items/export', itemController.exportItems);

  fastify.post(
    '/items/import',
    {
      schema: {
        response: {
          200: importReportSchema,
          400: errorResponseSchema,
        },
      },
    },
    itemController.importItems
  );

  fastify.post(
    '/items/:id/image',
    {
      schema: {
        params: itemParamsSchema,
        response: {
          200: imageUploadResponseSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    itemController.uploadItemImage
  );
}

export { registerItemRoutes };
