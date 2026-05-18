import * as itemController from '../controllers/item.controller.js';
import {
  createItemSchema,
  deleteResponseSchema,
  errorResponseSchema,
  githubSharedReposQuerySchema,
  githubSharedReposResponseSchema,
  imageUploadResponseSchema,
  importReportSchema,
  itemDetailsSchema,
  itemParamsSchema,
  itemQuerySchema,
  paginatedItemQuerySchema,
  paginatedItemsResponseSchema,
  itemSchema,
  updateItemSchema,
} from '../schemas/item.schemas.js';

function registerCrudRoutes(fastify, prefix) {
  fastify.get(
    prefix,
    {
      schema: {
        tags: ['items'],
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
        tags: ['items'],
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
        tags: ['items'],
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
        tags: ['items'],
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

async function registerApiV1Routes(fastify) {
  registerCrudRoutes(fastify, '/items');
  registerCrudRoutes(fastify, '/books');

  fastify.get(
    '/items/export',
    {
      schema: {
        tags: ['items'],
      },
    },
    itemController.exportItems
  );

  fastify.post(
    '/items/import',
    {
      schema: {
        tags: ['items'],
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
        tags: ['items'],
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

  fastify.get(
    '/items/:id/details',
    {
      schema: {
        tags: ['items'],
        params: itemParamsSchema,
        response: {
          200: itemDetailsSchema,
          404: errorResponseSchema,
        },
      },
    },
    itemController.getItemDetails
  );

  fastify.get(
    '/github/shared-repos',
    {
      schema: {
        tags: ['github'],
        querystring: githubSharedReposQuerySchema,
        response: {
          200: githubSharedReposResponseSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    itemController.getSharedReposV1
  );
}

async function registerApiV2Routes(fastify) {
  fastify.get(
    '/items',
    {
      schema: {
        tags: ['items'],
        querystring: paginatedItemQuerySchema,
        response: {
          200: paginatedItemsResponseSchema,
        },
      },
    },
    itemController.getPaginatedItems
  );

  fastify.get(
    '/github/shared-repos',
    {
      schema: {
        tags: ['github'],
        querystring: githubSharedReposQuerySchema,
        response: {
          200: githubSharedReposResponseSchema,
          400: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    itemController.getSharedReposV2
  );
}

export { registerApiV1Routes, registerApiV2Routes };
