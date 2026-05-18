import Ajv from 'ajv';
import { createWriteStream } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { stringify } from 'csv-stringify/sync';

import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants/errors.js';
import { createItemSchema } from '../schemas/item.schemas.js';
import {
  getSharedReposV1 as getSharedReposV1FromService,
  getSharedReposV2 as getSharedReposV2FromService,
} from '../services/github.service.js';
import * as itemService from '../services/item.service.js';
import { parseCsvItems, parseJsonItems } from '../utils/import-parsers.js';
import { serializeItem } from '../utils/item-serializer.js';
import { uploadsDir } from '../utils/paths.js';

const ajv = new Ajv({ allErrors: true });
const validateImportedItem = ajv.compile(createItemSchema);

async function getItems(request, reply) {
  const items = await itemService.getItems(request.query);
  return reply
    .code(200)
    .send(items.map((item) => serializeItem(request, item)));
}

async function createItem(request, reply) {
  const item = await itemService.createItem(request.body);
  return reply.code(201).send(serializeItem(request, item));
}

async function getPaginatedItems(request, reply) {
  const result = await itemService.getPaginatedItems(request.query);

  return reply.code(200).send({
    data: result.data.map((item) => serializeItem(request, item)),
    ...result.meta,
  });
}

async function updateItem(request, reply) {
  const id = Number.parseInt(request.params.id, 10);

  if (Object.hasOwn(request.body, 'id')) {
    return reply.badRequest(ERROR_MESSAGES.INVALID_UPDATES);
  }

  const item = await itemService.updateItem(id, request.body);

  if (!item) {
    return reply.notFound(ERROR_MESSAGES.NOT_FOUND);
  }

  return reply.code(200).send(serializeItem(request, item));
}

async function deleteItem(request, reply) {
  const id = Number.parseInt(request.params.id, 10);
  const deleted = await itemService.deleteItem(id);

  if (!deleted) {
    return reply.notFound(ERROR_MESSAGES.NOT_FOUND);
  }

  return reply.code(200).send({ message: SUCCESS_MESSAGES.DELETED });
}

async function exportItems(request, reply) {
  const items = await itemService.getItems(request.query);
  const csv = stringify(
    items.map((item) => serializeItem(request, item)),
    {
      header: true,
      columns: ['id', 'title', 'author', 'year', 'genre', 'image'],
    }
  );

  reply.header('Content-Type', 'text/csv; charset=utf-8');
  reply.header('Content-Disposition', 'attachment; filename="items.csv"');

  return reply.send(csv);
}

async function importItems(request, reply) {
  const upload = await request.file();

  if (!upload) {
    return reply.badRequest(ERROR_MESSAGES.FILE_REQUIRED);
  }

  const fileExtension = extname(upload.filename || '').toLowerCase();
  const mimeType = upload.mimetype;
  const content = await streamToString(upload.file);

  let items;

  try {
    if (fileExtension === '.csv' || mimeType === 'text/csv') {
      items = parseCsvItems(content);
    } else if (fileExtension === '.json' || mimeType === 'application/json') {
      items = parseJsonItems(content);
    } else {
      return reply.badRequest(ERROR_MESSAGES.INVALID_FILE_TYPE);
    }
  } catch (error) {
    request.log.error(error);
    return reply.badRequest(error.message || ERROR_MESSAGES.INVALID_JSON);
  }

  const report = {
    imported: 0,
    rejected: 0,
    errors: [],
  };

  for (const [index, item] of items.entries()) {
    const isValid = validateImportedItem(item);

    if (!isValid) {
      report.rejected += 1;
      report.errors.push({
        row: index + 1,
        reason: ajv.errorsText(validateImportedItem.errors, {
          separator: ', ',
        }),
      });
      continue;
    }

    await itemService.createItem(item);
    report.imported += 1;
  }

  return reply.code(200).send(report);
}

async function uploadItemImage(request, reply) {
  const id = Number.parseInt(request.params.id, 10);
  const existingItem = await itemService.getItemById(id);

  if (!existingItem) {
    return reply.notFound(ERROR_MESSAGES.NOT_FOUND);
  }

  const upload = await request.file();

  if (!upload) {
    return reply.badRequest(ERROR_MESSAGES.FILE_REQUIRED);
  }

  if (!['image/jpeg', 'image/png'].includes(upload.mimetype)) {
    return reply.badRequest(ERROR_MESSAGES.INVALID_FILE_TYPE);
  }

  const fileExtension = upload.mimetype === 'image/png' ? '.png' : '.jpg';
  const itemUploadDir = join(uploadsDir, String(id));
  const relativeImagePath = `/${id}/image${fileExtension}`;
  const absoluteImagePath = join(itemUploadDir, `image${fileExtension}`);

  await mkdir(itemUploadDir, { recursive: true });

  if (fileExtension === '.jpg') {
    await rm(join(itemUploadDir, 'image.png'), { force: true }).catch(() => {});
  } else {
    await rm(join(itemUploadDir, 'image.jpg'), { force: true }).catch(() => {});
  }

  await pipeline(upload.file, createWriteStream(absoluteImagePath));

  const updatedItem = await itemService.updateItemImage(id, relativeImagePath);

  return reply.code(200).send({
    message: SUCCESS_MESSAGES.IMAGE_UPLOADED,
    image: serializeItem(request, updatedItem).image,
  });
}

async function getItemDetails(request, reply) {
  const id = Number.parseInt(request.params.id, 10);
  const item = await itemService.getItemDetails(
    id,
    request.server.config.EXTERNAL_API_URL
  );

  if (!item) {
    return reply.notFound(ERROR_MESSAGES.NOT_FOUND);
  }

  return reply.code(200).send({
    ...serializeItem(request, item),
    genreDetails: item.genreDetails,
  });
}

async function getSharedReposV1(request, reply) {
  const result = await getSharedReposV1FromService(
    request.query.repo,
    request.server.config.GITHUB_TOKEN
  );
  return reply.code(200).send(result);
}

async function getSharedReposV2(request, reply) {
  const result = await getSharedReposV2FromService(
    request.query.repo,
    request.server.config.GITHUB_TOKEN
  );
  return reply.code(200).send(result);
}

async function streamToString(stream) {
  const chunks = [];

  for await (const chunk of stream) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString('utf8');
}

export {
  getItems,
  getPaginatedItems,
  createItem,
  updateItem,
  deleteItem,
  exportItems,
  importItems,
  uploadItemImage,
  getItemDetails,
  getSharedReposV1,
  getSharedReposV2,
};
